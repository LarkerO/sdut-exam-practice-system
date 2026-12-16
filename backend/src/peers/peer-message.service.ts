import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { In, Repository } from 'typeorm';
import { PeerMessage } from '../database/entities/peer_message.entity';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { User } from '../database/entities/user.entity';
import { EventBus } from '../common/events';
import {
  ALLOWED_STICKERS,
  isValidStickerId,
  MAX_MESSAGE_LENGTH,
  MAX_STICKER_CAPTION_LENGTH,
  PeerMessageDto,
  PeerStickerId,
  resolveAvatar,
  UUID_PATTERN,
} from './peer.constants';

export class PeerMessageError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface ConversationRowData {
  peerUuid: string;
  nick: string;
  avatar: ReturnType<typeof resolveAvatar>;
  statusText: string;
  lastLoginAt: number;
  isAdmin: boolean;
  lastMessage: PeerMessageDto;
  unreadCount: number;
}

@Injectable()
export class PeerMessageService {
  constructor(
    @InjectRepository(PeerMessage)
    private readonly messages: Repository<PeerMessage>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(PeerProfile)
    private readonly profiles: Repository<PeerProfile>,
    @InjectRedis()
    private readonly redis: Redis,
    private readonly events: EventBus,
  ) {}

  private serialize(row: {
    id: string;
    sender: string;
    recipient: string;
    kind: string;
    content: string;
    sticker: string | null;
    created_at: string | number;
    read_at: string | number | null;
  }): PeerMessageDto {
    const kind: 'text' | 'sticker' =
      row.kind === 'sticker' && isValidStickerId(row.sticker)
        ? 'sticker'
        : 'text';
    return {
      id: row.id,
      senderUuid: row.sender,
      recipientUuid: row.recipient,
      kind,
      content: row.content,
      sticker:
        kind === 'sticker' && isValidStickerId(row.sticker)
          ? row.sticker
          : null,
      createdAt: Number(row.created_at),
      readAt: row.read_at !== null ? Number(row.read_at) : null,
    };
  }

  private async checkRateLimit(senderUuid: string): Promise<void> {
    const key = `peers:rl:msg:${senderUuid}`;
    try {
      const count = await this.redis.incr(key);
      if (count === 1) await this.redis.expire(key, 30);
      if (count > 20) {
        throw new PeerMessageError(
          429,
          'rate_limited',
          '发送消息过于频繁，请稍后再试',
        );
      }
    } catch (error) {
      if (error instanceof PeerMessageError) throw error;
    }
  }

  async sendMessage(
    senderUuid: string,
    input: {
      recipientUuid?: unknown;
      kind?: unknown;
      content?: unknown;
      sticker?: unknown;
    },
  ): Promise<PeerMessageDto> {
    if (
      typeof input.recipientUuid !== 'string' ||
      !UUID_PATTERN.test(input.recipientUuid)
    ) {
      throw new PeerMessageError(400, 'invalid_recipient', '目标同学编号无效');
    }
    const recipientUuid = input.recipientUuid;
    if (recipientUuid === senderUuid) {
      throw new PeerMessageError(400, 'self_message', '不能给自己发送消息');
    }

    const recipient = await this.users.findOneBy({ uuid: recipientUuid });
    if (!recipient?.auth_subject) {
      throw new PeerMessageError(
        404,
        'recipient_not_found',
        '该同学账号不存在',
      );
    }

    const kind: 'text' | 'sticker' =
      input.kind === 'sticker' ? 'sticker' : 'text';
    let content = '';
    let sticker: PeerStickerId | null = null;

    if (kind === 'sticker') {
      if (!isValidStickerId(input.sticker)) {
        throw new PeerMessageError(400, 'invalid_sticker', '贴纸类型无效');
      }
      sticker = input.sticker;
      const customCaption =
        typeof input.content === 'string'
          ? input.content.trim().slice(0, MAX_STICKER_CAPTION_LENGTH)
          : '';
      content = customCaption || ALLOWED_STICKERS[sticker];
    } else {
      if (typeof input.content !== 'string') {
        throw new PeerMessageError(400, 'invalid_content', '请输入消息内容');
      }
      content = input.content.trim();
      if (!content || content.length > MAX_MESSAGE_LENGTH) {
        throw new PeerMessageError(
          400,
          'invalid_content',
          `消息内容须为 1–${MAX_MESSAGE_LENGTH} 个字符`,
        );
      }
    }

    await this.checkRateLimit(senderUuid);

    const now = Date.now();
    const saved = await this.messages.save(
      this.messages.create({
        sender: senderUuid,
        recipient: recipientUuid,
        kind,
        content,
        sticker,
        created_at: now,
        read_at: null,
      }),
    );

    const dto = this.serialize(saved);
    await this.events.publish('peer.message-sent', {
      messageId: dto.id,
      senderUuid: dto.senderUuid,
      recipientUuid: dto.recipientUuid,
      kind: dto.kind,
      content: dto.content,
      sticker: dto.sticker,
      createdAt: dto.createdAt,
    });
    return dto;
  }

  async unreadTotal(userUuid: string): Promise<number> {
    const [row]: { count: string }[] = await this.messages.query(
      'SELECT COUNT(*)::text AS count FROM peer_messages WHERE recipient = $1 AND read_at IS NULL',
      [userUuid],
    );
    return Number(row?.count || 0);
  }

  async listConversations(userUuid: string): Promise<ConversationRowData[]> {
    const latestRows: Array<{
      peer_uuid: string;
      id: string;
      sender: string;
      recipient: string;
      kind: string;
      content: string;
      sticker: string | null;
      created_at: string;
      read_at: string | null;
    }> = await this.messages.query(
      `SELECT DISTINCT ON (peer_uuid)
         CASE WHEN sender = $1 THEN recipient ELSE sender END AS peer_uuid,
         id, sender, recipient, kind, content, sticker, created_at, read_at
       FROM peer_messages
       WHERE sender = $1 OR recipient = $1
       ORDER BY peer_uuid, created_at DESC`,
      [userUuid],
    );

    if (!latestRows.length) return [];

    const unreadRows: Array<{ sender: string; count: string }> =
      await this.messages.query(
        `SELECT sender, COUNT(*)::text AS count
         FROM peer_messages
         WHERE recipient = $1 AND read_at IS NULL
         GROUP BY sender`,
        [userUuid],
      );
    const unreadMap = new Map(
      unreadRows.map((row) => [row.sender, Number(row.count)]),
    );

    const peerUuids = latestRows.map((row) => row.peer_uuid);
    const [userRows, profileRows] = await Promise.all([
      this.users.findBy({ uuid: In(peerUuids) }),
      this.profiles.findBy({ user: In(peerUuids) }),
    ]);

    const userMap = new Map(
      userRows.filter((u) => Boolean(u.auth_subject)).map((u) => [u.uuid, u]),
    );
    const profileMap = new Map(profileRows.map((p) => [p.user, p]));

    return latestRows
      .filter((row) => userMap.has(row.peer_uuid))
      .map((row) => {
        const user = userMap.get(row.peer_uuid)!;
        const profile = profileMap.get(row.peer_uuid);
        return {
          peerUuid: user.uuid,
          nick: user.nick || '同学',
          avatar: resolveAvatar(user.uuid, profile?.avatar),
          statusText: profile?.status_text || '',
          lastLoginAt: user.last_login
            ? new Date(user.last_login).getTime()
            : Number(row.created_at),
          isAdmin: user.permission >= 10,
          lastMessage: this.serialize(row),
          unreadCount: unreadMap.get(user.uuid) || 0,
        };
      })
      .sort((a, b) => b.lastMessage.createdAt - a.lastMessage.createdAt);
  }

  async listMessages(
    userUuid: string,
    peerUuid: string,
    options: { before?: number; limit?: number },
  ): Promise<{
    peer: {
      uuid: string;
      nick: string;
      avatar: ReturnType<typeof resolveAvatar>;
      statusText: string;
      lastLoginAt: number;
      isAdmin: boolean;
    };
    messages: PeerMessageDto[];
    hasMore: boolean;
  }> {
    if (!UUID_PATTERN.test(peerUuid)) {
      throw new PeerMessageError(400, 'invalid_peer', '目标同学编号无效');
    }
    if (peerUuid === userUuid) {
      throw new PeerMessageError(
        400,
        'self_conversation',
        '不能与自己建立会话',
      );
    }

    const [peerUser, peerProfile] = await Promise.all([
      this.users.findOneBy({ uuid: peerUuid }),
      this.profiles.findOneBy({ user: peerUuid }),
    ]);
    if (!peerUser?.auth_subject) {
      throw new PeerMessageError(404, 'peer_not_found', '该同学账号不存在');
    }

    const limit = Math.min(Math.max(Number(options.limit) || 40, 1), 100);
    const hasBefore =
      typeof options.before === 'number' &&
      Number.isFinite(options.before) &&
      options.before > 0;

    const rows: Array<{
      id: string;
      sender: string;
      recipient: string;
      kind: string;
      content: string;
      sticker: string | null;
      created_at: string;
      read_at: string | null;
    }> = hasBefore
      ? await this.messages.query(
          `SELECT id, sender, recipient, kind, content, sticker, created_at, read_at
           FROM peer_messages
           WHERE LEAST(sender, recipient) = LEAST($1::varchar, $2::varchar)
             AND GREATEST(sender, recipient) = GREATEST($1::varchar, $2::varchar)
             AND created_at < $3
           ORDER BY created_at DESC
           LIMIT $4`,
          [userUuid, peerUuid, options.before, limit + 1],
        )
      : await this.messages.query(
          `SELECT id, sender, recipient, kind, content, sticker, created_at, read_at
           FROM peer_messages
           WHERE LEAST(sender, recipient) = LEAST($1::varchar, $2::varchar)
             AND GREATEST(sender, recipient) = GREATEST($1::varchar, $2::varchar)
           ORDER BY created_at DESC
           LIMIT $3`,
          [userUuid, peerUuid, limit + 1],
        );

    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;
    const messages = sliced.reverse().map((row) => this.serialize(row));

    return {
      peer: {
        uuid: peerUser.uuid,
        nick: peerUser.nick || '同学',
        avatar: resolveAvatar(peerUser.uuid, peerProfile?.avatar),
        statusText: peerProfile?.status_text || '',
        lastLoginAt: peerUser.last_login
          ? new Date(peerUser.last_login).getTime()
          : Date.now(),
        isAdmin: peerUser.permission >= 10,
      },
      messages,
      hasMore,
    };
  }

  async markRead(
    readerUuid: string,
    peerUuid: string,
  ): Promise<{ marked: number; readAt: number }> {
    if (!UUID_PATTERN.test(peerUuid)) {
      throw new PeerMessageError(400, 'invalid_peer', '目标同学编号无效');
    }
    const readAt = Date.now();
    const updated: Array<{ id: string }> = await this.messages.query(
      `UPDATE peer_messages
       SET read_at = $1
       WHERE sender = $2 AND recipient = $3 AND read_at IS NULL
       RETURNING id`,
      [readAt, peerUuid, readerUuid],
    );
    if (updated.length > 0) {
      await this.events.publish('peer.conversation-read', {
        readerUuid,
        peerUuid,
        readAt,
      });
    }
    return { marked: updated.length, readAt };
  }
}
