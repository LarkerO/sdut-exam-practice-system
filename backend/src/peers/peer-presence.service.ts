import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis, { ChainableCommander } from 'ioredis';
import { randomUUID } from 'node:crypto';
import { In, Repository } from 'typeorm';
import { EventBus } from '../common/events';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { StudyRoom } from '../database/entities/study_room.entity';
import { User } from '../database/entities/user.entity';
import {
  computeMemberId,
  DEFAULT_ROOM_ID,
  isValidAvatarId,
  isValidMoodId,
  isValidRoomId,
  isValidStickerId,
  MAX_SUBJECT_LABEL_LENGTH,
  MyStudyRoomStateDto,
  normalizeActivity,
  PeerActivityKey,
  PeerMoodId,
  PRESENCE_REDIS_TTL_SECONDS,
  PRESENCE_TTL_MS,
  resolveAvatar,
  StudyRoomMemberDto,
} from './peer.constants';

interface StoredClientPresence {
  clientId: string;
  tokenHash: string;
  roomId: string;
  activity: PeerActivityKey;
  subjectLabel: string;
  joinedAt: number;
  lastActiveAt: number;
  expiresAt: number;
}

const ONLINE_ZSET_KEY = 'peers:online';
const userClientsKey = (uuid: string) => `peers:clients:${uuid}`;

const roomKey = (id: string) => `peers:room-online:${id}`;

// Recompute the single counted room from this user's live tabs in the same
// Redis transaction as each mutation. A tab leaving can expose an older tab.
const REINDEX = `
local uuid, now, ttl = ARGV[1], tonumber(ARGV[2]), ARGV[3]
local previous = redis.call('GET', KEYS[3])
local latest
local entries = redis.call('HGETALL', KEYS[1])
for i = 1, #entries, 2 do
  local ok, tab = pcall(cjson.decode, entries[i+1])
  if not ok or type(tab) ~= 'table' or (tonumber(tab.expiresAt) or 0) <= now then
    redis.call('HDEL', KEYS[1], entries[i])
  else
    if ARGV[5] ~= '' and tab.roomId == ARGV[5] then
      tab.roomId = ARGV[6]
      redis.call('HSET', KEYS[1], entries[i], cjson.encode(tab))
    end
    if not latest or tab.lastActiveAt > latest.lastActiveAt then latest = tab end
  end
end
if previous and (not latest or previous ~= latest.roomId) then
  redis.call('ZREM', ARGV[4] .. previous, uuid)
end
if latest then
  local room = ARGV[4] .. latest.roomId
  redis.call('SET', KEYS[3], latest.roomId, 'EX', ttl)
  redis.call('ZADD', KEYS[2], latest.expiresAt, uuid)
  redis.call('ZREMRANGEBYSCORE', KEYS[2], '-inf', now)
  redis.call('ZADD', room, latest.expiresAt, uuid)
  redis.call('ZREMRANGEBYSCORE', room, '-inf', now)
  redis.call('EXPIRE', room, ttl)
else
  redis.call('DEL', KEYS[3])
  redis.call('ZREM', KEYS[2], uuid)
end
`;

export class PeerPresenceError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

@Injectable()
export class PeerPresenceService {
  private readonly logger = new Logger(PeerPresenceService.name);

  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(PeerProfile)
    private readonly profiles: Repository<PeerProfile>,
    @InjectRepository(StudyRoom)
    private readonly rooms: Repository<StudyRoom>,
    @InjectRedis()
    private readonly redis: Redis,
    private readonly config: ConfigService,
    private readonly events: EventBus,
  ) {}

  memberIdFor(userUuid: string): string {
    return computeMemberId(
      userUuid,
      this.config.getOrThrow<string>('jwt.secret'),
    );
  }

  private sanitizeSubject(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_SUBJECT_LABEL_LENGTH);
  }

  private parseClient(raw: string | undefined): StoredClientPresence | null {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<StoredClientPresence>;
      if (
        !parsed.clientId ||
        !parsed.tokenHash ||
        typeof parsed.expiresAt !== 'number'
      ) {
        return null;
      }
      return {
        clientId: parsed.clientId,
        tokenHash: parsed.tokenHash,
        roomId: isValidRoomId(parsed.roomId) ? parsed.roomId : DEFAULT_ROOM_ID,
        activity: normalizeActivity(parsed.activity),
        subjectLabel: this.sanitizeSubject(parsed.subjectLabel),
        joinedAt: Number(parsed.joinedAt) || Date.now(),
        lastActiveAt: Number(parsed.lastActiveAt) || Date.now(),
        expiresAt: parsed.expiresAt,
      };
    } catch {
      return null;
    }
  }

  private activeClients(
    rawMap: Record<string, string>,
    now: number,
  ): StoredClientPresence[] {
    const active: StoredClientPresence[] = [];
    for (const raw of Object.values(rawMap)) {
      const parsed = this.parseClient(raw);
      if (parsed && parsed.expiresAt > now) active.push(parsed);
    }
    return active;
  }

  private async readActiveClients(
    userUuid: string,
    now = Date.now(),
  ): Promise<StoredClientPresence[]> {
    try {
      const rawMap = await this.redis.hgetall(userClientsKey(userUuid));
      return this.activeClients(rawMap, now);
    } catch {
      return [];
    }
  }

  private async commitClients(
    userUuid: string,
    transaction: ChainableCommander,
    deletedRoomId = '',
  ) {
    const results = await transaction
      .eval(
        REINDEX,
        3,
        userClientsKey(userUuid),
        ONLINE_ZSET_KEY,
        `peers:counted-room:${userUuid}`,
        userUuid,
        Date.now(),
        PRESENCE_REDIS_TTL_SECONDS,
        roomKey(''),
        deletedRoomId,
        DEFAULT_ROOM_ID,
      )
      .exec();
    const failure = results?.find(([error]) => error);
    if (failure) throw failure[0];
    return results?.[0]?.[1];
  }

  async onlineCount(): Promise<number> {
    return this.redis
      .zcount(ONLINE_ZSET_KEY, `(${Date.now()}`, '+inf')
      .catch(() => 0);
  }

  async roomCounts(ids: string[]): Promise<Map<string, number>> {
    const pipeline = this.redis.pipeline();
    const min = `(${Date.now()}`;
    for (const id of ids) pipeline.zcount(roomKey(id), min, '+inf');
    const counts = await pipeline.exec().catch(() => null);
    return new Map(ids.map((id, i) => [id, Number(counts?.[i]?.[1]) || 0]));
  }

  async visibleUsers(uuids: string[]): Promise<Set<string>> {
    const profiles = await this.profiles.find({
      select: { user: true },
      where: { user: In([...new Set(uuids)]), visible: true },
    });
    return new Set(profiles.map((p) => p.user));
  }

  private aggregateClients(clients: StoredClientPresence[]): {
    roomId: string;
    activity: PeerActivityKey;
    subjectLabel: string;
    joinedAt: number;
    lastActiveAt: number;
  } | null {
    if (!clients.length) return null;
    let latest = clients[0];
    let earliestJoin = clients[0].joinedAt;
    for (const item of clients) {
      if (item.lastActiveAt > latest.lastActiveAt) latest = item;
      if (item.joinedAt < earliestJoin) earliestJoin = item.joinedAt;
    }
    return {
      roomId: latest.roomId,
      activity: latest.activity,
      subjectLabel: latest.subjectLabel,
      joinedAt: earliestJoin,
      lastActiveAt: latest.lastActiveAt,
    };
  }

  async getMyState(
    userUuid: string,
    clientId?: string,
  ): Promise<MyStudyRoomStateDto> {
    const [user, profile, clients] = await Promise.all([
      this.users.findOne({ select: { nick: true }, where: { uuid: userUuid } }),
      this.profiles.findOneBy({ user: userUuid }),
      this.readActiveClients(userUuid),
    ]);
    const memberId = this.memberIdFor(userUuid);
    const visible = Boolean(profile?.visible);
    const agg = visible ? this.aggregateClients(clients) : null;
    const mood: PeerMoodId =
      profile && isValidMoodId(profile.mood) ? profile.mood : 'focus';
    const tab =
      visible && clientId
        ? clients.find((c) => c.clientId === clientId)
        : undefined;
    const roomId =
      tab?.roomId ||
      agg?.roomId ||
      (profile && isValidRoomId(profile.current_room_id)
        ? profile.current_room_id
        : DEFAULT_ROOM_ID);

    return {
      memberId,
      nick: user?.nick || '同学',
      avatar: resolveAvatar(memberId, profile?.avatar),
      mood,
      visible,
      roomId,
      activity: agg?.activity || 'peers',
      subjectLabel: agg?.subjectLabel || '',
      joinedAt: agg?.joinedAt || 0,
      activeSessionCount: visible ? clients.length : 0,
    };
  }

  async isUserOptedIn(userUuid: string): Promise<boolean> {
    const profile = await this.profiles.findOneBy({ user: userUuid });
    return Boolean(profile?.visible);
  }

  async joinRoom(
    userUuid: string,
    clientId: string,
    tokenHash: string,
    input: { roomId: string; activity?: unknown; subjectLabel?: unknown },
  ): Promise<MyStudyRoomStateDto> {
    const now = Date.now();
    const existingProfile = await this.profiles.findOneBy({ user: userUuid });
    const previousVisible = Boolean(existingProfile?.visible);
    const previousRoomId = existingProfile?.current_room_id || DEFAULT_ROOM_ID;
    await this.profiles.upsert(
      {
        user: userUuid,
        visible: true,
        current_room_id: input.roomId,
        updated_at: now,
      },
      ['user'],
    );

    const activeClients = await this.readActiveClients(userUuid, now);
    const previousClient = activeClients.find((c) => c.clientId === clientId);
    const roomChanged =
      !previousVisible ||
      (previousClient
        ? previousClient.roomId !== input.roomId
        : previousRoomId !== input.roomId);

    const record: StoredClientPresence = {
      clientId,
      tokenHash,
      roomId: input.roomId,
      activity: normalizeActivity(input.activity),
      subjectLabel: this.sanitizeSubject(input.subjectLabel),
      joinedAt: roomChanged ? now : previousClient?.joinedAt || now,
      lastActiveAt: now,
      expiresAt: now + PRESENCE_TTL_MS,
    };

    try {
      await this.commitClients(
        userUuid,
        this.redis
          .multi()
          .hset(userClientsKey(userUuid), clientId, JSON.stringify(record))
          .expire(userClientsKey(userUuid), PRESENCE_REDIS_TTL_SECONDS),
      );
    } catch (error) {
      this.logger.warn(
        `Failed to record join presence: ${error instanceof Error ? error.message : 'unknown'}`,
      );
    }

    await this.events.publish('study-room.presence-changed', {
      userUuid,
      memberId: this.memberIdFor(userUuid),
      roomId: input.roomId,
      previousRoomId:
        previousVisible && previousRoomId !== input.roomId
          ? previousRoomId
          : undefined,
      online: true,
      updatedAt: now,
    });

    return this.getMyState(userUuid);
  }

  async heartbeat(
    userUuid: string,
    clientId: string,
    tokenHash: string,
    input: { activity?: unknown; subjectLabel?: unknown },
  ): Promise<MyStudyRoomStateDto> {
    const profile = await this.profiles.findOneBy({ user: userUuid });
    // Default opt-in invariant: hidden users NEVER write presence or broadcast.
    if (!profile?.visible) {
      return this.getMyState(userUuid);
    }

    const now = Date.now();
    const key = userClientsKey(userUuid);
    const raw = await this.redis.hgetall(key).catch(() => null);
    if (!raw) return this.getMyState(userUuid, clientId);
    const activeClients = this.activeClients(raw, now);
    const previousClient = activeClients.find((c) => c.clientId === clientId);
    // A delayed heartbeat must not undo a more recent explicit room switch.
    const joinedRoom = previousClient?.roomId ?? profile.current_room_id;
    const roomId =
      joinedRoom !== DEFAULT_ROOM_ID &&
      isValidRoomId(joinedRoom) &&
      (await this.rooms.existsBy({ id: joinedRoom }))
        ? joinedRoom
        : DEFAULT_ROOM_ID;
    const activity = normalizeActivity(input.activity);
    const subjectLabel = this.sanitizeSubject(input.subjectLabel);

    const record: StoredClientPresence = {
      clientId,
      tokenHash,
      roomId,
      activity,
      subjectLabel,
      joinedAt: previousClient?.joinedAt || now,
      lastActiveAt: now,
      expiresAt: now + PRESENCE_TTL_MS,
    };

    const serialized = JSON.stringify(record);
    try {
      // Compare against the exact tab read above, including its token and room.
      const written = await this.commitClients(
        userUuid,
        this.redis.multi().eval(
          `local old = redis.call('HGET', KEYS[1], ARGV[1]) or ''
         if old ~= ARGV[2] then return 0 end
         redis.call('HSET', KEYS[1], ARGV[1], ARGV[3])
         redis.call('EXPIRE', KEYS[1], ARGV[4])
         return 1`,
          1,
          key,
          clientId,
          raw[clientId] ?? '',
          serialized,
          PRESENCE_REDIS_TTL_SECONDS,
        ),
      );
      if (!written) return this.getMyState(userUuid, clientId);
    } catch {
      return this.getMyState(userUuid, clientId);
    }

    const changed =
      this.aggregateClients(activeClients)?.roomId !== roomId ||
      !previousClient ||
      previousClient.roomId !== roomId ||
      previousClient.activity !== activity ||
      previousClient.subjectLabel !== subjectLabel;
    if (changed) {
      await this.events.publish('study-room.presence-changed', {
        userUuid,
        memberId: this.memberIdFor(userUuid),
        roomId,
        previousRoomId:
          previousClient && previousClient.roomId !== roomId
            ? previousClient.roomId
            : undefined,
        online: true,
        updatedAt: now,
      });
    }

    const self = await this.getMyState(userUuid, clientId);
    if (!self.visible) {
      // An opt-out can finish between the profile read and Redis renewal.
      await this.commitClients(
        userUuid,
        this.redis.multi().eval(
          `if redis.call('HGET', KEYS[1], ARGV[1]) == ARGV[2] then
             redis.call('HDEL', KEYS[1], ARGV[1])
           end`,
          1,
          key,
          clientId,
          serialized,
        ),
      ).catch(() => {});
      return self;
    }
    return self;
  }

  async updateProfile(
    userUuid: string,
    patch: { avatar?: unknown; mood?: unknown },
  ): Promise<MyStudyRoomStateDto> {
    const changes: Partial<PeerProfile> = {};
    if (patch.avatar !== undefined) {
      if (patch.avatar === '') {
        changes.avatar = '';
      } else if (isValidAvatarId(patch.avatar)) {
        changes.avatar = patch.avatar;
      } else {
        throw new PeerPresenceError(400, 'invalid_avatar', '头像编号无效');
      }
    }

    if (patch.mood !== undefined) {
      if (isValidMoodId(patch.mood)) {
        changes.mood = patch.mood;
      } else {
        throw new PeerPresenceError(400, 'invalid_mood', '学习状态标签无效');
      }
    }

    const now = Date.now();
    await this.profiles.upsert(
      { user: userUuid, ...changes, updated_at: now },
      ['user'],
    );
    if (await this.isUserOptedIn(userUuid)) {
      const clients = await this.readActiveClients(userUuid, now);
      if (clients.length) {
        const agg = this.aggregateClients(clients)!;
        await this.events.publish('study-room.presence-changed', {
          userUuid,
          memberId: this.memberIdFor(userUuid),
          roomId: agg.roomId,
          online: true,
          updatedAt: now,
        });
      }
    }

    return this.getMyState(userUuid);
  }

  async leaveClient(userUuid: string, clientId: string): Promise<void> {
    const now = Date.now();
    const beforeClients = await this.readActiveClients(userUuid, now);
    const leaving = beforeClients.find((c) => c.clientId === clientId);
    if (!leaving) return;

    await this.commitClients(
      userUuid,
      this.redis.multi().hdel(userClientsKey(userUuid), clientId),
    );
    const remaining = beforeClients.filter((c) => c.clientId !== clientId);

    if (!remaining.length) {
      await this.events.publish('study-room.presence-changed', {
        userUuid,
        memberId: this.memberIdFor(userUuid),
        roomId: leaving.roomId,
        online: false,
        updatedAt: now,
      });
      return;
    }

    const agg = this.aggregateClients(remaining)!;

    if (agg.roomId !== leaving.roomId) {
      await this.events.publish('study-room.presence-changed', {
        userUuid,
        memberId: this.memberIdFor(userUuid),
        roomId: agg.roomId,
        previousRoomId: leaving.roomId,
        online: true,
        updatedAt: now,
      });
    }
  }

  async leaveTokenSessions(
    userUuid: string,
    tokenHashes: string[],
  ): Promise<void> {
    if (!tokenHashes.length) return;
    const hashSet = new Set(tokenHashes);
    const now = Date.now();
    const beforeClients = await this.readActiveClients(userUuid, now);
    const toRemove = beforeClients.filter((c) => hashSet.has(c.tokenHash));
    if (!toRemove.length) return;

    await this.commitClients(
      userUuid,
      this.redis
        .multi()
        .hdel(userClientsKey(userUuid), ...toRemove.map((c) => c.clientId)),
    );

    const remaining = beforeClients.filter((c) => !hashSet.has(c.tokenHash));
    if (!remaining.length) {
      const prevRooms = [...new Set(toRemove.map((c) => c.roomId))];
      for (const roomId of prevRooms) {
        await this.events.publish('study-room.presence-changed', {
          userUuid,
          memberId: this.memberIdFor(userUuid),
          roomId,
          online: false,
          updatedAt: now,
        });
      }
      return;
    }

    const agg = this.aggregateClients(remaining)!;
    await this.events.publish('study-room.presence-changed', {
      userUuid,
      memberId: this.memberIdFor(userUuid),
      roomId: agg.roomId,
      online: true,
      updatedAt: now,
    });
  }

  async optOut(userUuid: string): Promise<MyStudyRoomStateDto> {
    await this.profiles.update(
      { user: userUuid },
      { visible: false, updated_at: Date.now() },
    );
    await this.events.publish('study-room.opted-out', { userUuid });
    await this.commitClients(
      userUuid,
      this.redis.multi().del(userClientsKey(userUuid)),
    ).catch(() => {});
    return this.getMyState(userUuid);
  }

  async clearAllPresenceForDeletedUser(userUuid: string): Promise<void> {
    const now = Date.now();
    const beforeClients = await this.readActiveClients(userUuid, now);
    await this.commitClients(
      userUuid,
      this.redis.multi().del(userClientsKey(userUuid)),
    ).catch(() => {});
    if (beforeClients.length) {
      const memberId = this.memberIdFor(userUuid);
      for (const roomId of [...new Set(beforeClients.map((c) => c.roomId))]) {
        await this.events.publish('study-room.presence-changed', {
          userUuid,
          memberId,
          roomId,
          online: false,
          updatedAt: now,
        });
      }
    }
  }

  async moveDeletedRoomClientsToHall(deletedRoomId: string): Promise<void> {
    const now = Date.now();
    let userUuids: string[] = [];
    try {
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
      userUuids = await this.redis.zrangebyscore(ONLINE_ZSET_KEY, now, '+inf');
    } catch {
      return;
    }
    for (const userUuid of userUuids) {
      const clients = await this.readActiveClients(userUuid, now);
      if (clients.some((client) => client.roomId === deletedRoomId)) {
        await this.commitClients(
          userUuid,
          this.redis.multi(),
          deletedRoomId,
        ).catch(() => {});
        await this.events.publish('study-room.presence-changed', {
          userUuid,
          memberId: this.memberIdFor(userUuid),
          roomId: DEFAULT_ROOM_ID,
          previousRoomId: deletedRoomId,
          online: true,
          updatedAt: now,
        });
      }
    }
  }

  async sendCheer(
    userUuid: string,
    roomId: string,
    sticker: unknown,
    clientId: string,
    tokenHash: string,
  ): Promise<void> {
    const [user, profile] = await Promise.all([
      this.users.findOne({ select: { nick: true }, where: { uuid: userUuid } }),
      this.profiles.findOneBy({ user: userUuid }),
    ]);
    if (!profile?.visible) {
      throw new PeerPresenceError(
        403,
        'not_opted_in',
        '请先加入公共自习室后再发送加油贴纸',
      );
    }
    const clients = await this.readActiveClients(userUuid);
    if (
      !clients.some(
        (c) =>
          c.clientId === clientId &&
          c.tokenHash === tokenHash &&
          c.roomId === roomId,
      )
    ) {
      throw new PeerPresenceError(403, 'not_in_room', '请先加入该自习室');
    }
    if (!isValidStickerId(sticker)) {
      throw new PeerPresenceError(400, 'invalid_sticker', '贴纸类型无效');
    }

    const rlKey = `peers:rl:cheer:${userUuid}`;
    try {
      const ok = await this.redis.set(rlKey, '1', 'EX', 5, 'NX');
      if (!ok) {
        throw new PeerPresenceError(
          429,
          'cheer_rate_limited',
          '发送加油贴纸太快啦，请 5 秒后再试',
        );
      }
    } catch (error) {
      if (error instanceof PeerPresenceError) throw error;
    }

    const memberId = this.memberIdFor(userUuid);
    await this.events.publish('study-room.cheer-sent', {
      id: randomUUID(),
      roomId,
      memberId,
      senderNick: user?.nick || '同学',
      senderAvatar: resolveAvatar(memberId, profile.avatar),
      sticker,
      createdAt: Date.now(),
    });
  }

  async roomMembers(
    userUuid: string,
    roomId: string,
  ): Promise<StudyRoomMemberDto[]> {
    const snapshot = await this.collectActiveSnapshot(userUuid, roomId);
    return snapshot.membersByRoom.get(roomId) || [];
  }

  async collectActiveSnapshot(
    viewerUuid: string | null,
    roomId?: string,
  ): Promise<{
    onlineCount: number;
    countsByRoom: Map<string, number>;
    membersByRoom: Map<string, StudyRoomMemberDto[]>;
  }> {
    const now = Date.now();
    const countsByRoom = new Map<string, number>();
    const membersByRoom = new Map<string, StudyRoomMemberDto[]>();

    let candidateUuids: string[] = [];
    try {
      const index = roomId ? roomKey(roomId) : ONLINE_ZSET_KEY;
      await this.redis.zremrangebyscore(index, '-inf', now);
      candidateUuids = await this.redis.zrangebyscore(index, `(${now}`, '+inf');
    } catch {
      return { onlineCount: 0, countsByRoom, membersByRoom };
    }

    if (!candidateUuids.length) {
      return { onlineCount: 0, countsByRoom, membersByRoom };
    }

    const pipeline = this.redis.pipeline();
    for (const uuid of candidateUuids) pipeline.hgetall(userClientsKey(uuid));
    const [userRows, profileRows, clientLists] = await Promise.all([
      this.users.find({
        select: { uuid: true, nick: true, auth_subject: true },
        where: { uuid: In(candidateUuids) },
      }),
      this.profiles.find({
        select: { user: true, visible: true, avatar: true, mood: true },
        where: { user: In(candidateUuids) },
      }),
      pipeline.exec().catch(() => null),
    ]);

    const userMap = new Map(
      userRows.filter((u) => Boolean(u.auth_subject)).map((u) => [u.uuid, u]),
    );
    const profileMap = new Map(profileRows.map((p) => [p.user, p]));

    let onlineCount = 0;

    candidateUuids.forEach((uuid, index) => {
      const user = userMap.get(uuid);
      const profile = profileMap.get(uuid);
      const raw = clientLists?.[index]?.[1] as
        | Record<string, string>
        | undefined;
      const clients = this.activeClients(raw ?? {}, now);
      const agg = this.aggregateClients(clients);
      if (!user || !profile?.visible || !agg) {
        return;
      }

      onlineCount += 1;
      const memberId = this.memberIdFor(uuid);
      const mood: PeerMoodId = isValidMoodId(profile.mood)
        ? profile.mood
        : 'focus';
      const member: StudyRoomMemberDto = {
        memberId,
        nick: user.nick || '同学',
        avatar: resolveAvatar(memberId, profile.avatar),
        mood,
        activity: agg.activity,
        subjectLabel: agg.subjectLabel,
        roomId: agg.roomId,
        joinedAt: agg.joinedAt,
        lastActiveAt: agg.lastActiveAt,
        isSelf: Boolean(viewerUuid && uuid === viewerUuid),
      };

      countsByRoom.set(agg.roomId, (countsByRoom.get(agg.roomId) || 0) + 1);
      const list = membersByRoom.get(agg.roomId) || [];
      list.push(member);
      membersByRoom.set(agg.roomId, list);
    });

    for (const list of membersByRoom.values()) {
      list.sort((a, b) => {
        if (a.isSelf !== b.isSelf) return a.isSelf ? -1 : 1;
        return a.joinedAt - b.joinedAt;
      });
    }

    return { onlineCount, countsByRoom, membersByRoom };
  }
}
