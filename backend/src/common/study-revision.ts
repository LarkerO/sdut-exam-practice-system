import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { User } from '../database/entities/user.entity';
import { EntityManager } from 'typeorm';

export const studyRecordKinds = [
  'progress',
  'wrong',
  'favorite',
  'attempts',
  'reading',
  'annotations',
  'memory',
] as const;
export type StudyRecordKind = (typeof studyRecordKinds)[number];
export interface StudyRecordReset {
  revision: string;
  cleared_at: number;
}
export type StudyRecordResets = Record<StudyRecordKind, StudyRecordReset>;

export async function lockStudyRecords(manager: EntityManager, user: string) {
  await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [
    'progress:' + user,
  ]);
}
export async function assertStudyRevision(
  manager: EntityManager,
  user: string,
  kind: StudyRecordKind,
  revision?: string,
) {
  if (!(await manager.existsBy(User, { uuid: user })))
    throw new UnauthorizedException('平台账号已删除，请重新登录');
  const rows: { revision: string }[] = await manager.query(
    'SELECT revision FROM study_record_resets WHERE "user"=$1 AND kind=$2',
    [user, kind],
  );
  if ((rows[0]?.revision || '0') !== (revision || '0'))
    throw new ConflictException('学习记录已清除，请同步最新状态后重试');
}
