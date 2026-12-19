import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { UserSetting } from '../database/entities/user_setting.entity';
import { OidcIdentity } from '../auth/oidc.service';
import { DEFAULT_ROOM_ID } from '../peers/peer.constants';
import { EventBus } from '../common/events';
import { lockStudyRecords, studyRecordKinds } from '../common/study-revision';
import { isRegistrationEnabled } from '../config/config';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserSetting)
    private readonly settings: Repository<UserSetting>,
    private readonly events: EventBus,
  ) {}
  async authenticateOidc(identity: OidcIdentity): Promise<User> {
    const result = await this.users.manager.transaction(async (manager) => {
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [identity.issuer + '\n' + identity.subject],
      );
      let user = await manager.findOneBy(User, {
        auth_issuer: identity.issuer,
        auth_subject: identity.subject,
      });
      const created = !user;
      if (!user) {
        if (!isRegistrationEnabled()) throw new Error('Registration closed');
        user = manager.create(User, {
          auth_issuer: identity.issuer,
          auth_subject: identity.subject,
          nick: identity.nickname || '同学',
          permission: 0,
          profession_main_subject: -1,
          reg_date: new Date(),
          last_login: new Date(),
        });
      }
      user.account_label = identity.accountLabel;
      user.last_login = new Date();
      user = await manager.save(user);
      return { user, created };
    });
    await this.events.publish('account.authenticated', {
      userUuid: result.user.uuid,
      created: result.created,
    });
    return result.user;
  }
  findUserByUuid(uuid: string) {
    return this.users.findOneBy({ uuid });
  }
  findByNick(nick: string) {
    return this.users.findOneBy({ nick });
  }
  async updateNick(uuid: string, nick: string) {
    await this.users.update({ uuid }, { nick });
  }
  listUsers() {
    return this.users.find({
      where: { auth_subject: Not(IsNull()) },
      order: { reg_date: 'DESC' },
    });
  }
  async updateUser(
    uuid: string,
    changes: { nick?: string; permission?: number },
  ) {
    const user = await this.findUserByUuid(uuid);
    if (!user?.auth_subject) throw new Error('用户不存在');
    if (changes.nick !== undefined) {
      if (
        typeof changes.nick !== 'string' ||
        !changes.nick.trim() ||
        changes.nick.length > 100
      )
        throw new Error('昵称不合法');
      user.nick = changes.nick.trim();
    }
    if (changes.permission !== undefined) {
      if (
        !Number.isInteger(changes.permission) ||
        changes.permission < 0 ||
        changes.permission > 100
      )
        throw new Error('权限不合法');
      user.permission = changes.permission;
    }
    return this.users.save(user);
  }
  async deleteUser(uuid: string) {
    const result = await this.users.manager.transaction(async (manager) => {
      await lockStudyRecords(manager, uuid);
      // Token issuance locks the account row too. Wait for it before removing
      // sessions so an in-flight login cannot leave a new orphaned session.
      await manager.findOne(User, {
        where: { uuid },
        lock: { mode: 'pessimistic_write' },
      });
      const pids: { pid: string }[] = await manager.query(
        'SELECT DISTINCT pid FROM practice_attempts WHERE "user"=$1',
        [uuid],
      );
      for (const table of [
        'tokens',
        'user_settings',
        'done_questions',
        'star_questions',
        'practice_attempts',
        'study_sessions',
        'recitation_annotations',
        'memory_attempts',
        'memory_states',
        'study_record_resets',
        'peer_profiles',
      ])
        await manager.query('DELETE FROM "' + table + '" WHERE "user" = $1', [
          uuid,
        ]);
      const rooms: { id: string }[] = await manager.query(
        'DELETE FROM study_rooms WHERE creator = $1 RETURNING id',
        [uuid],
      );
      const roomIds = rooms.map((room) => room.id);
      if (roomIds.length) {
        await manager.query(
          'UPDATE peer_profiles SET current_room_id = $1, updated_at = $2 WHERE current_room_id = ANY($3::varchar[])',
          [DEFAULT_ROOM_ID, Date.now(), roomIds],
        );
      }
      const deleted = (await manager.delete(User, { uuid })).affected > 0;
      return { deleted, roomIds, pids: pids.map((item) => item.pid) };
    });
    for (const roomId of result.roomIds) {
      await this.events.publish('study-room.catalog-changed', {
        roomId,
        action: 'deleted',
        updatedAt: Date.now(),
      });
    }
    await this.events.publish('study.records-cleared', {
      userUuid: uuid,
      kinds: [...studyRecordKinds],
      pids: result.pids,
    });
    if (result.deleted) {
      await this.events.publish('account.deleted', { userUuid: uuid });
    }
    return result.deleted;
  }
  async userSettingTemplate(uuid: string) {
    const user = await this.findUserByUuid(uuid);
    return {
      user_main_profession_subject: user?.profession_main_subject ?? -1,
      auto_sync_data: true,
      auto_save_progress: true,
      auto_star_question: true,
      show_user_stat: false,
      show_name: 'nick',
    };
  }
}
