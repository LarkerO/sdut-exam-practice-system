import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { In, Repository } from 'typeorm';
import { EventBus } from '../common/events';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { StudyRoom } from '../database/entities/study_room.entity';
import { User } from '../database/entities/user.entity';
import {
  DEFAULT_ROOM_ID,
  DEFAULT_ROOM_NAME,
  MAX_CUSTOM_ROOMS,
  MAX_ROOM_NAME_LENGTH,
  MAX_SUBJECT_LABEL_LENGTH,
  MIN_ROOM_NAME_LENGTH,
  ROOM_IDLE_EXPIRE_MS,
  StudyRoomSummaryDto,
  UUID_PATTERN,
} from './peer.constants';

export class StudyRoomError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

@Injectable()
export class StudyRoomService {
  constructor(
    @InjectRepository(StudyRoom)
    private readonly rooms: Repository<StudyRoom>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(PeerProfile)
    private readonly profiles: Repository<PeerProfile>,
    @InjectRedis()
    private readonly redis: Redis,
    private readonly events: EventBus,
  ) {}

  private sanitizeRoomName(value: unknown): string {
    if (typeof value !== 'string') {
      throw new StudyRoomError(400, 'invalid_room_name', '请输入自习室名称');
    }
    const cleaned = value
      .replace(/[\u0000-\u001F\u007F\u200B-\u200F\uFEFF]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const chars = [...cleaned];
    if (
      chars.length < MIN_ROOM_NAME_LENGTH ||
      chars.length > MAX_ROOM_NAME_LENGTH
    ) {
      throw new StudyRoomError(
        400,
        'invalid_room_name',
        `自习室名称须为 ${MIN_ROOM_NAME_LENGTH}–${MAX_ROOM_NAME_LENGTH} 个字符`,
      );
    }
    return cleaned;
  }

  private sanitizeSubject(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_SUBJECT_LABEL_LENGTH);
  }

  async pruneIdleRooms(activeRoomIds: Set<string>): Promise<void> {
    const cutoff = Date.now() - ROOM_IDLE_EXPIRE_MS;
    const rows = await this.rooms.find();
    const staleIds = rows
      .filter(
        (room) =>
          Number(room.last_active_at) < cutoff && !activeRoomIds.has(room.id),
      )
      .map((room) => room.id);
    if (!staleIds.length) return;
    const removed = await this.rooms
      .createQueryBuilder()
      .delete()
      .where('id IN (:...ids) AND last_active_at < :cutoff', {
        ids: staleIds,
        cutoff,
      })
      .returning('id')
      .execute();
    const deletedIds = (removed.raw as { id: string }[]).map((row) => row.id);
    if (!deletedIds.length) return;
    await this.profiles
      .createQueryBuilder()
      .update(PeerProfile)
      .set({ current_room_id: DEFAULT_ROOM_ID })
      .where('current_room_id IN (:...ids)', { ids: deletedIds })
      .execute();
    for (const roomId of deletedIds) {
      await this.events.publish('study-room.catalog-changed', {
        roomId,
        action: 'deleted',
        updatedAt: Date.now(),
      });
    }
  }

  async roomExists(roomId: string): Promise<boolean> {
    if (roomId === DEFAULT_ROOM_ID) return true;
    if (!UUID_PATTERN.test(roomId)) return false;
    return this.rooms.existsBy({ id: roomId });
  }

  async touchRoom(roomId: string): Promise<void> {
    if (roomId === DEFAULT_ROOM_ID || !UUID_PATTERN.test(roomId)) return;
    await this.rooms.update({ id: roomId }, { last_active_at: Date.now() });
  }

  async roomIds(): Promise<string[]> {
    const rows = await this.rooms.find({ select: { id: true } });
    return [DEFAULT_ROOM_ID, ...rows.map((row) => row.id)];
  }

  async countPublicRooms(): Promise<number> {
    const customCount = await this.rooms.count();
    return 1 + customCount;
  }

  async listRoomsInternal(
    countsByRoom: Map<string, number>,
  ): Promise<Array<StudyRoomSummaryDto & { creatorUuid: string | null }>> {
    const activeIds = new Set<string>();
    for (const [id, count] of countsByRoom.entries()) {
      if (count > 0) activeIds.add(id);
    }
    await this.pruneIdleRooms(activeIds);

    const customRooms = await this.rooms.find({
      order: { created_at: 'DESC' },
    });
    const creatorUuids = [...new Set(customRooms.map((r) => r.creator))];
    const creators = creatorUuids.length
      ? await this.users.find({
          select: { uuid: true, nick: true },
          where: { uuid: In(creatorUuids) },
        })
      : [];
    const creatorNameMap = new Map(
      creators.map((user) => [user.uuid, user.nick || '同学']),
    );

    const hallSummary: StudyRoomSummaryDto & { creatorUuid: string | null } = {
      id: DEFAULT_ROOM_ID,
      name: DEFAULT_ROOM_NAME,
      subjectLabel: '全科目公共自习',
      creatorName: '系统默认',
      memberCount: countsByRoom.get(DEFAULT_ROOM_ID) || 0,
      isDefault: true,
      isOwner: false,
      createdAt: 0,
      creatorUuid: null,
    };

    const customSummaries = customRooms
      .map((room) => ({
        id: room.id,
        name: room.name,
        subjectLabel: room.subject_label || '',
        creatorName: creatorNameMap.get(room.creator) || '同学',
        memberCount: countsByRoom.get(room.id) || 0,
        isDefault: false,
        isOwner: false,
        createdAt: Number(room.created_at),
        creatorUuid: room.creator,
      }))
      .sort((a, b) => {
        if (b.memberCount !== a.memberCount)
          return b.memberCount - a.memberCount;
        return b.createdAt - a.createdAt;
      });

    return [hallSummary, ...customSummaries];
  }

  async listRooms(
    viewerUuid: string | null,
    countsByRoom: Map<string, number>,
  ): Promise<StudyRoomSummaryDto[]> {
    const internal = await this.listRoomsInternal(countsByRoom);
    return internal.map(({ creatorUuid, ...room }) => ({
      ...room,
      isOwner: Boolean(viewerUuid && creatorUuid === viewerUuid),
    }));
  }

  async createRoom(
    creatorUuid: string,
    input: { name?: unknown; subjectLabel?: unknown },
    activeRoomIds: Set<string>,
  ): Promise<StudyRoomSummaryDto> {
    const name = this.sanitizeRoomName(input.name);
    const subjectLabel = this.sanitizeSubject(input.subjectLabel);

    const rlKey = `peers:rl:create_room:${creatorUuid}`;
    try {
      const count = await this.redis.incr(rlKey);
      if (count === 1) await this.redis.expire(rlKey, 600);
      if (count > 3) {
        throw new StudyRoomError(
          429,
          'room_rate_limited',
          '创建自习室过于频繁，请 10 分钟后再试',
        );
      }
    } catch (error) {
      if (error instanceof StudyRoomError) throw error;
    }

    await this.pruneIdleRooms(activeRoomIds);
    const currentCount = await this.rooms.count();
    if (currentCount >= MAX_CUSTOM_ROOMS) {
      throw new StudyRoomError(
        409,
        'room_limit_reached',
        '当前公共自习室数量已达上限，请直接加入现有自习室',
      );
    }

    const now = Date.now();
    const saved = await this.rooms.save(
      this.rooms.create({
        name,
        subject_label: subjectLabel,
        creator: creatorUuid,
        created_at: now,
        last_active_at: now,
      }),
    );

    const creator = await this.users.findOneBy({ uuid: creatorUuid });
    await this.events.publish('study-room.catalog-changed', {
      roomId: saved.id,
      action: 'created',
      updatedAt: now,
    });

    return {
      id: saved.id,
      name: saved.name,
      subjectLabel: saved.subject_label,
      creatorName: creator?.nick || '同学',
      memberCount: 0,
      isDefault: false,
      isOwner: true,
      createdAt: Number(saved.created_at),
    };
  }

  async renameRoom(
    actorUuid: string,
    isAdmin: boolean,
    roomId: string,
    input: { name?: unknown; subjectLabel?: unknown },
  ): Promise<StudyRoomSummaryDto> {
    if (roomId === DEFAULT_ROOM_ID || !UUID_PATTERN.test(roomId)) {
      throw new StudyRoomError(400, 'invalid_room', '默认自习大厅不可重命名');
    }
    const room = await this.rooms.findOneBy({ id: roomId });
    if (!room) {
      throw new StudyRoomError(
        404,
        'room_not_found',
        '自习室不存在或已自动关闭',
      );
    }
    if (!isAdmin && room.creator !== actorUuid) {
      throw new StudyRoomError(
        403,
        'room_forbidden',
        '仅自习室创建者或管理员可修改名称',
      );
    }

    room.name = this.sanitizeRoomName(input.name);
    if (input.subjectLabel !== undefined) {
      room.subject_label = this.sanitizeSubject(input.subjectLabel);
    }
    room.last_active_at = Date.now();
    const saved = await this.rooms.save(room);
    const creator = await this.users.findOneBy({ uuid: saved.creator });

    await this.events.publish('study-room.catalog-changed', {
      roomId: saved.id,
      action: 'renamed',
      updatedAt: Number(saved.last_active_at),
    });

    return {
      id: saved.id,
      name: saved.name,
      subjectLabel: saved.subject_label,
      creatorName: creator?.nick || '同学',
      memberCount: 0,
      isDefault: false,
      isOwner: saved.creator === actorUuid,
      createdAt: Number(saved.created_at),
    };
  }

  async deleteRoom(
    actorUuid: string,
    isAdmin: boolean,
    roomId: string,
  ): Promise<void> {
    if (roomId === DEFAULT_ROOM_ID || !UUID_PATTERN.test(roomId)) {
      throw new StudyRoomError(400, 'invalid_room', '默认自习大厅不可解散');
    }
    const room = await this.rooms.findOneBy({ id: roomId });
    if (!room) {
      throw new StudyRoomError(404, 'room_not_found', '自习室不存在');
    }
    if (!isAdmin && room.creator !== actorUuid) {
      throw new StudyRoomError(
        403,
        'room_forbidden',
        '仅自习室创建者或管理员可解散',
      );
    }

    await this.rooms.delete({ id: roomId });
    await this.profiles
      .createQueryBuilder()
      .update(PeerProfile)
      .set({ current_room_id: DEFAULT_ROOM_ID })
      .where('current_room_id = :roomId', { roomId })
      .execute();

    await this.events.publish('study-room.catalog-changed', {
      roomId,
      action: 'deleted',
      updatedAt: Date.now(),
    });
  }
}
