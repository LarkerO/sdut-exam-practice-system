import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { In, Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { EventBus } from '../common/events';
import {
  isValidAvatarId,
  MAX_STATUS_TEXT_LENGTH,
  MAX_SUBJECT_LABEL_LENGTH,
  MyPeerProfileDto,
  normalizeActivity,
  PeerActivityKey,
  PeerUserSummary,
  PRESENCE_REDIS_TTL_SECONDS,
  PRESENCE_TTL_MS,
  resolveAvatar,
} from './peer.constants';

interface StoredPresencePayload {
  activity: PeerActivityKey;
  subjectLabel: string;
  lastActiveAt: number;
}

const ONLINE_ZSET_KEY = 'peers:online';
const presenceKey = (uuid: string) => `peers:presence:${uuid}`;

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
    private readonly events: EventBus,
  ) {}

  private sanitizeText(value: unknown, maxLength: number): string {
    if (typeof value !== 'string') return '';
    return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
  }

  private parsePresence(raw: string | null): StoredPresencePayload | null {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<StoredPresencePayload>;
      return {
        activity: normalizeActivity(parsed.activity),
        subjectLabel: this.sanitizeText(
          parsed.subjectLabel,
          MAX_SUBJECT_LABEL_LENGTH,
        ),
        lastActiveAt: Number(parsed.lastActiveAt) || Date.now(),
      };
    } catch {
      return null;
    }
  }

  async pruneExpired(now = Date.now()): Promise<void> {
    try {
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
    } catch (error) {
      this.logger.warn(
        `Failed to prune peer presence set: ${error instanceof Error ? error.message : 'unknown'}`,
      );
    }
  }

  async onlineCount(): Promise<number> {
    try {
      const now = Date.now();
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
      return await this.redis.zcard(ONLINE_ZSET_KEY);
    } catch {
      return 0;
    }
  }

  async getMyState(userUuid: string): Promise<MyPeerProfileDto> {
    const [user, profile, rawPresence] = await Promise.all([
      this.users.findOneBy({ uuid: userUuid }),
      this.profiles.findOneBy({ user: userUuid }),
      this.redis.get(presenceKey(userUuid)).catch(() => null),
    ]);
    const presence = this.parsePresence(rawPresence);
    const visible = profile ? profile.visible : true;
    return {
      uuid: userUuid,
      nick: user?.nick || '同学',
      avatar: resolveAvatar(userUuid, profile?.avatar),
      statusText: profile?.status_text || '',
      activity: presence?.activity || 'peers',
      subjectLabel: presence?.subjectLabel || '',
      online: visible && Boolean(presence),
      lastActiveAt:
        presence?.lastActiveAt ||
        (user?.last_login ? new Date(user.last_login).getTime() : Date.now()),
      isAdmin: (user?.permission ?? 0) >= 10,
      visible,
    };
  }

  async updateProfile(
    userUuid: string,
    patch: { avatar?: unknown; statusText?: unknown; visible?: unknown },
  ): Promise<MyPeerProfileDto> {
    const existing = await this.profiles.findOneBy({ user: userUuid });
    let avatar = existing?.avatar || '';
    if (patch.avatar !== undefined) {
      if (patch.avatar === '') {
        avatar = '';
      } else if (isValidAvatarId(patch.avatar)) {
        avatar = patch.avatar;
      } else {
        throw new Error('头像编号无效');
      }
    }

    let statusText = existing?.status_text || '';
    if (patch.statusText !== undefined) {
      if (typeof patch.statusText !== 'string') {
        throw new Error('状态签名格式无效');
      }
      statusText = this.sanitizeText(patch.statusText, MAX_STATUS_TEXT_LENGTH);
    }

    let visible = existing ? existing.visible : true;
    if (patch.visible !== undefined) {
      if (typeof patch.visible !== 'boolean') {
        throw new Error('在线可见性开关无效');
      }
      visible = patch.visible;
    }

    const now = Date.now();
    await this.profiles.save({
      user: userUuid,
      avatar,
      status_text: statusText,
      visible,
      updated_at: now,
    });

    const currentPresence = this.parsePresence(
      await this.redis.get(presenceKey(userUuid)).catch(() => null),
    );
    if (!visible) {
      await this.redis
        .multi()
        .zrem(ONLINE_ZSET_KEY, userUuid)
        .del(presenceKey(userUuid))
        .exec()
        .catch(() => {});
    } else if (currentPresence) {
      await this.redis
        .multi()
        .zadd(ONLINE_ZSET_KEY, now + PRESENCE_TTL_MS, userUuid)
        .set(
          presenceKey(userUuid),
          JSON.stringify({ ...currentPresence, lastActiveAt: now }),
          'EX',
          PRESENCE_REDIS_TTL_SECONDS,
        )
        .exec()
        .catch(() => {});
    }

    await this.events.publish('peer.presence-updated', {
      userUuid,
      online: visible && Boolean(currentPresence),
      visible,
      activity: currentPresence?.activity || 'peers',
      subjectLabel: currentPresence?.subjectLabel || '',
      updatedAt: now,
    });

    return this.getMyState(userUuid);
  }

  async heartbeat(
    userUuid: string,
    input: { activity?: unknown; subjectLabel?: unknown },
  ): Promise<MyPeerProfileDto> {
    const profile = await this.profiles.findOneBy({ user: userUuid });
    const visible = profile ? profile.visible : true;
    const now = Date.now();
    const activity = normalizeActivity(input.activity);
    const subjectLabel = this.sanitizeText(
      input.subjectLabel,
      MAX_SUBJECT_LABEL_LENGTH,
    );

    const previous = this.parsePresence(
      await this.redis.get(presenceKey(userUuid)).catch(() => null),
    );

    if (!visible) {
      await this.redis
        .multi()
        .zrem(ONLINE_ZSET_KEY, userUuid)
        .del(presenceKey(userUuid))
        .exec()
        .catch(() => {});
      if (previous) {
        await this.events.publish('peer.presence-updated', {
          userUuid,
          online: false,
          visible: false,
          activity,
          subjectLabel,
          updatedAt: now,
        });
      }
      return this.getMyState(userUuid);
    }

    const payload: StoredPresencePayload = {
      activity,
      subjectLabel,
      lastActiveAt: now,
    };

    await this.redis
      .multi()
      .zadd(ONLINE_ZSET_KEY, now + PRESENCE_TTL_MS, userUuid)
      .set(
        presenceKey(userUuid),
        JSON.stringify(payload),
        'EX',
        PRESENCE_REDIS_TTL_SECONDS,
      )
      .exec()
      .catch(() => {});

    const changed =
      !previous ||
      previous.activity !== activity ||
      previous.subjectLabel !== subjectLabel;
    if (changed) {
      await this.events.publish('peer.presence-updated', {
        userUuid,
        online: true,
        visible: true,
        activity,
        subjectLabel,
        updatedAt: now,
      });
    }

    return this.getMyState(userUuid);
  }

  async leave(userUuid: string): Promise<void> {
    const existed = await this.redis
      .zscore(ONLINE_ZSET_KEY, userUuid)
      .catch(() => null);
    await this.redis
      .multi()
      .zrem(ONLINE_ZSET_KEY, userUuid)
      .del(presenceKey(userUuid))
      .exec()
      .catch(() => {});
    if (existed) {
      await this.events.publish('peer.presence-updated', {
        userUuid,
        online: false,
        visible: false,
        activity: 'other',
        subjectLabel: '',
        updatedAt: Date.now(),
      });
    }
  }

  async getPresenceMap(
    uuids: string[],
  ): Promise<Map<string, StoredPresencePayload>> {
    const result = new Map<string, StoredPresencePayload>();
    if (!uuids.length) return result;
    try {
      const now = Date.now();
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
      const uniqueUuids = [...new Set(uuids)];
      const [scores, payloads] = await Promise.all([
        Promise.all(
          uniqueUuids.map((id) => this.redis.zscore(ONLINE_ZSET_KEY, id)),
        ),
        this.redis.mget(...uniqueUuids.map((id) => presenceKey(id))),
      ]);
      uniqueUuids.forEach((id, idx) => {
        const score = scores[idx] ? Number(scores[idx]) : 0;
        if (score > now) {
          const parsed = this.parsePresence(payloads[idx]);
          if (parsed) result.set(id, parsed);
        }
      });
    } catch {
      // Return empty map if Redis is temporarily unreachable.
    }
    return result;
  }

  async listOnlinePeers(viewerUuid: string): Promise<{
    onlineCount: number;
    peers: PeerUserSummary[];
  }> {
    const now = Date.now();
    let memberUuids: string[] = [];
    try {
      await this.redis.zremrangebyscore(ONLINE_ZSET_KEY, '-inf', now);
      memberUuids = await this.redis.zrangebyscore(
        ONLINE_ZSET_KEY,
        now,
        '+inf',
      );
    } catch {
      return { onlineCount: 0, peers: [] };
    }

    if (!memberUuids.length) {
      return { onlineCount: 0, peers: [] };
    }

    const [payloads, userRows, profileRows] = await Promise.all([
      this.redis
        .mget(...memberUuids.map((id) => presenceKey(id)))
        .catch(() => memberUuids.map(() => null)),
      this.users.findBy({ uuid: In(memberUuids) }),
      this.profiles.findBy({ user: In(memberUuids) }),
    ]);

    const userMap = new Map(
      userRows.filter((u) => Boolean(u.auth_subject)).map((u) => [u.uuid, u]),
    );
    const profileMap = new Map(profileRows.map((p) => [p.user, p]));

    const staleUuids: string[] = [];
    const activePeers: PeerUserSummary[] = [];
    let visibleOnlineCount = 0;

    memberUuids.forEach((uuid, index) => {
      const user = userMap.get(uuid);
      const profile = profileMap.get(uuid);
      const presence = this.parsePresence(payloads[index]);
      if (!user || !presence || (profile && !profile.visible)) {
        staleUuids.push(uuid);
        return;
      }
      visibleOnlineCount += 1;
      if (uuid === viewerUuid) return;
      activePeers.push({
        uuid: user.uuid,
        nick: user.nick || '同学',
        avatar: resolveAvatar(user.uuid, profile?.avatar),
        statusText: profile?.status_text || '',
        activity: presence.activity,
        subjectLabel: presence.subjectLabel,
        online: true,
        lastActiveAt: presence.lastActiveAt,
        isAdmin: user.permission >= 10,
      });
    });

    if (staleUuids.length) {
      void this.redis.zrem(ONLINE_ZSET_KEY, ...staleUuids).catch(() => {});
    }

    activePeers.sort((a, b) => b.lastActiveAt - a.lastActiveAt);

    return {
      onlineCount: visibleOnlineCount,
      peers: activePeers,
    };
  }
}
