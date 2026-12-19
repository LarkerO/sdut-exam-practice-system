import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { randomUUID } from 'node:crypto';
import { In, Repository } from 'typeorm';
import { EventBus } from '../common/events';
import { PeerProfile } from '../database/entities/peer_profile.entity';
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

  private async readActiveClients(
    userUuid: string,
    now = Date.now(),
  ): Promise<StoredClientPresence[]> {
    try {
      const rawMap = await this.redis.hgetall(userClientsKey(userUuid));
      const active: StoredClientPresence[] = [];
      const expiredFields: string[] = [];
      for (const [field, raw] of Object.entries(rawMap)) {
        const parsed = this.parseClient(raw);
        if (!parsed || parsed.expiresAt <= now) {
          expiredFields.push(field);
        } else {
          active.push(parsed);
        }
      }
      if (expiredFields.length) {
        await this.redis
          .hdel(userClientsKey(userUuid), ...expiredFields)
          .catch(() => {});
      }
      if (!active.length) {
        await this.redis.zrem(ONLINE_ZSET_KEY, userUuid).catch(() => {});
      }
      return active;
    } catch {
      return [];
    }
  }

  private aggregateClients(clients: StoredClientPresence[]): {
    roomId: string;
    activity: PeerActivityKey;
    subjectLabel: string;
    joinedAt: number;
    lastActiveAt: number;
    maxExpiresAt: number;
  } | null {
    if (!clients.length) return null;
    let latest = clients[0];
    let earliestJoin = clients[0].joinedAt;
    let maxExpiresAt = clients[0].expiresAt;
    for (const item of clients) {
      if (item.lastActiveAt > latest.lastActiveAt) latest = item;
      if (item.joinedAt < earliestJoin) earliestJoin = item.joinedAt;
      if (item.expiresAt > maxExpiresAt) maxExpiresAt = item.expiresAt;
    }
    return {
      roomId: latest.roomId,
      activity: latest.activity,
      subjectLabel: latest.subjectLabel,
      joinedAt: earliestJoin,
      lastActiveAt: latest.lastActiveAt,
      maxExpiresAt,
    };
  }

  async getMyState(userUuid: string): Promise<MyStudyRoomStateDto> {
    const [user, profile, clients] = await Promise.all([
      this.users.findOneBy({ uuid: userUuid }),
      this.profiles.findOneBy({ user: userUuid }),
      this.readActiveClients(userUuid),
    ]);
    const memberId = this.memberIdFor(userUuid);
    const visible = Boolean(profile?.visible);
    const agg = visible ? this.aggregateClients(clients) : null;
    const mood: PeerMoodId =
      profile && isValidMoodId(profile.mood) ? profile.mood : 'focus';
    const roomId =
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
    const mood: PeerMoodId =
      existingProfile && isValidMoodId(existingProfile.mood)
        ? existingProfile.mood
        : 'focus';

    await this.profiles.save({
      user: userUuid,
      avatar: existingProfile?.avatar || '',
      mood,
      visible: true,
      current_room_id: input.roomId,
      updated_at: now,
    });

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
      await this.redis
        .multi()
        .hset(userClientsKey(userUuid), clientId, JSON.stringify(record))
        .expire(userClientsKey(userUuid), PRESENCE_REDIS_TTL_SECONDS)
        .zadd(ONLINE_ZSET_KEY, record.expiresAt, userUuid)
        .exec();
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
    input: { roomId?: string; activity?: unknown; subjectLabel?: unknown },
  ): Promise<MyStudyRoomStateDto> {
    const profile = await this.profiles.findOneBy({ user: userUuid });
    // Default opt-in invariant: hidden users NEVER write presence or broadcast.
    if (!profile?.visible) {
      return this.getMyState(userUuid);
    }

    const now = Date.now();
    const activeClients = await this.readActiveClients(userUuid, now);
    const previousClient = activeClients.find((c) => c.clientId === clientId);
    const roomId =
      input.roomId && isValidRoomId(input.roomId)
        ? input.roomId
        : isValidRoomId(profile.current_room_id)
          ? profile.current_room_id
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

    try {
      await this.redis
        .multi()
        .hset(userClientsKey(userUuid), clientId, JSON.stringify(record))
        .expire(userClientsKey(userUuid), PRESENCE_REDIS_TTL_SECONDS)
        .zadd(ONLINE_ZSET_KEY, record.expiresAt, userUuid)
        .exec();
    } catch {
      // Ignore transient Redis error on heartbeat.
    }

    const changed =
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

    return this.getMyState(userUuid);
  }

  async updateProfile(
    userUuid: string,
    patch: { avatar?: unknown; mood?: unknown },
  ): Promise<MyStudyRoomStateDto> {
    const existing = await this.profiles.findOneBy({ user: userUuid });
    let avatar = existing?.avatar || '';
    if (patch.avatar !== undefined) {
      if (patch.avatar === '') {
        avatar = '';
      } else if (isValidAvatarId(patch.avatar)) {
        avatar = patch.avatar;
      } else {
        throw new PeerPresenceError(400, 'invalid_avatar', '头像编号无效');
      }
    }

    let mood: PeerMoodId =
      existing && isValidMoodId(existing.mood) ? existing.mood : 'focus';
    if (patch.mood !== undefined) {
      if (isValidMoodId(patch.mood)) {
        mood = patch.mood;
      } else {
        throw new PeerPresenceError(400, 'invalid_mood', '学习状态标签无效');
      }
    }

    const visible = Boolean(existing?.visible);
    const currentRoomId =
      existing && isValidRoomId(existing.current_room_id)
        ? existing.current_room_id
        : DEFAULT_ROOM_ID;
    const now = Date.now();

    await this.profiles.save({
      user: userUuid,
      avatar,
      mood,
      visible,
      current_room_id: currentRoomId,
      updated_at: now,
    });

    // Issue 5 fix: NEVER broadcast profile edits while user is hidden / not joined.
    if (visible) {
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

    await this.redis.hdel(userClientsKey(userUuid), clientId).catch(() => {});
    const remaining = beforeClients.filter((c) => c.clientId !== clientId);

    if (!remaining.length) {
      await this.redis.zrem(ONLINE_ZSET_KEY, userUuid).catch(() => {});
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
    await this.redis
      .zadd(ONLINE_ZSET_KEY, agg.maxExpiresAt, userUuid)
      .catch(() => {});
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

    await this.redis
      .hdel(userClientsKey(userUuid), ...toRemove.map((c) => c.clientId))
      .catch(() => {});

    const remaining = beforeClients.filter((c) => !hashSet.has(c.tokenHash));
    if (!remaining.length) {
      await this.redis.zrem(ONLINE_ZSET_KEY, userUuid).catch(() => {});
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
    await this.redis
      .zadd(ONLINE_ZSET_KEY, agg.maxExpiresAt, userUuid)
      .catch(() => {});
  }

  async optOut(userUuid: string): Promise<MyStudyRoomStateDto> {
    const now = Date.now();
    const existing = await this.profiles.findOneBy({ user: userUuid });
    const wasVisible = Boolean(existing?.visible);
    const beforeClients = await this.readActiveClients(userUuid, now);
    const prevRooms = [
      ...new Set(
        beforeClients.length
          ? beforeClients.map((c) => c.roomId)
          : [existing?.current_room_id || DEFAULT_ROOM_ID],
      ),
    ];

    await this.profiles.save({
      user: userUuid,
      avatar: existing?.avatar || '',
      mood: existing && isValidMoodId(existing.mood) ? existing.mood : 'focus',
      visible: false,
      current_room_id:
        existing && isValidRoomId(existing.current_room_id)
          ? existing.current_room_id
          : DEFAULT_ROOM_ID,
      updated_at: now,
    });

    await this.redis
      .multi()
      .del(userClientsKey(userUuid))
      .zrem(ONLINE_ZSET_KEY, userUuid)
      .exec()
      .catch(() => {});

    // Issue 5 fix: ONLY emit a minimal leave notice if the user was previously visible & online.
    if (wasVisible && beforeClients.length) {
      const memberId = this.memberIdFor(userUuid);
      for (const roomId of prevRooms) {
        await this.events.publish('study-room.presence-changed', {
          userUuid,
          memberId,
          roomId,
          online: false,
          updatedAt: now,
        });
      }
    }

    return this.getMyState(userUuid);
  }

  async clearAllPresenceForDeletedUser(userUuid: string): Promise<void> {
    const now = Date.now();
    const beforeClients = await this.readActiveClients(userUuid, now);
    await this.redis
      .multi()
      .del(userClientsKey(userUuid))
      .zrem(ONLINE_ZSET_KEY, userUuid)
      .exec()
      .catch(() => {});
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
      let moved = false;
      for (const client of clients) {
        if (client.roomId === deletedRoomId) {
          client.roomId = DEFAULT_ROOM_ID;
          moved = true;
          await this.redis
            .hset(
              userClientsKey(userUuid),
              client.clientId,
              JSON.stringify(client),
            )
            .catch(() => {});
        }
      }
      if (moved) {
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
  ): Promise<void> {
    const [user, profile] = await Promise.all([
      this.users.findOneBy({ uuid: userUuid }),
      this.profiles.findOneBy({ user: userUuid }),
    ]);
    if (!profile?.visible) {
      throw new PeerPresenceError(
        403,
        'not_opted_in',
        '请先加入公共自习室后再发送加油贴纸',
      );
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

  async collectActiveSnapshot(viewerUuid: string | null): Promise<{
    onlineCount: number;
    countsByRoom: Map<string, number>;
    membersByRoom: Map<string, StudyRoomMemberDto[]>;
  }> {
    const now = Date.now();
    const countsByRoom = new Map<string, number>();
    const membersByRoom = new Map<string, StudyRoomMemberDto[]>();

    let candidateUuids: string[] = [];
    try {
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
      candidateUuids = await this.redis.zrangebyscore(
        ONLINE_ZSET_KEY,
        now,
        '+inf',
      );
    } catch {
      return { onlineCount: 0, countsByRoom, membersByRoom };
    }

    if (!candidateUuids.length) {
      return { onlineCount: 0, countsByRoom, membersByRoom };
    }

    const [userRows, profileRows, clientLists] = await Promise.all([
      this.users.findBy({ uuid: In(candidateUuids) }),
      this.profiles.findBy({ user: In(candidateUuids) }),
      Promise.all(
        candidateUuids.map((uuid) => this.readActiveClients(uuid, now)),
      ),
    ]);

    const userMap = new Map(
      userRows.filter((u) => Boolean(u.auth_subject)).map((u) => [u.uuid, u]),
    );
    const profileMap = new Map(profileRows.map((p) => [p.user, p]));

    let onlineCount = 0;
    const staleUuids: string[] = [];

    candidateUuids.forEach((uuid, index) => {
      const user = userMap.get(uuid);
      const profile = profileMap.get(uuid);
      const clients = clientLists[index];
      const agg = this.aggregateClients(clients);
      if (!user || !profile?.visible || !agg) {
        staleUuids.push(uuid);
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

    if (staleUuids.length) {
      void this.redis.zrem(ONLINE_ZSET_KEY, ...staleUuids).catch(() => {});
    }

    for (const list of membersByRoom.values()) {
      list.sort((a, b) => {
        if (a.isSelf !== b.isSelf) return a.isSelf ? -1 : 1;
        return a.joinedAt - b.joinedAt;
      });
    }

    return { onlineCount, countsByRoom, membersByRoom };
  }
}
