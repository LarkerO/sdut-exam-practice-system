import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { EventBus } from '../common/events';
import {
  lockStudyRecords,
  studyRecordKinds,
  StudyRecordKind,
  StudyRecordResets,
} from '../common/study-revision';

@Injectable()
export class StudyRecordsService {
  constructor(
    private readonly database: DataSource,
    private readonly events: EventBus,
  ) {}
  async resets(user: string): Promise<StudyRecordResets> {
    const resets = Object.fromEntries(
      studyRecordKinds.map((kind) => [kind, { revision: '0', cleared_at: 0 }]),
    ) as StudyRecordResets;
    const rows: {
      kind: StudyRecordKind;
      revision: string;
      cleared_at: string;
    }[] = await this.database.query(
      'SELECT kind, revision, cleared_at FROM study_record_resets WHERE "user"=$1',
      [user],
    );
    for (const row of rows)
      if (studyRecordKinds.includes(row.kind))
        resets[row.kind] = {
          revision: row.revision,
          cleared_at: Number(row.cleared_at),
        };
    return resets;
  }
  async clear(user: string, kinds: StudyRecordKind[]) {
    if (
      !Array.isArray(kinds) ||
      !kinds.length ||
      kinds.length > studyRecordKinds.length ||
      kinds.some((kind) => !studyRecordKinds.includes(kind))
    )
      throw new BadRequestException('请选择有效的学习记录项目');
    const unique = [...new Set(kinds)];
    const result = await this.database.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      const pids: { pid: string }[] = unique.includes('attempts')
        ? await manager.query(
            'SELECT DISTINCT pid FROM practice_attempts WHERE "user"=$1',
            [user],
          )
        : [];
      const tables: Record<Exclude<StudyRecordKind, 'reading'>, string> = {
        progress: 'done_questions',
        wrong: 'star_questions',
        favorite: 'star_questions',
        attempts: 'practice_attempts',
        annotations: 'recitation_annotations',
        memory: 'memory_attempts',
      };
      const clearedAt = Date.now();
      for (const kind of unique) {
        if (kind === 'memory')
          await manager.query('DELETE FROM memory_states WHERE "user"=$1', [
            user,
          ]);
        if (kind === 'attempts' || kind === 'reading')
          await manager.query(
            'DELETE FROM study_sessions WHERE "user"=$1 AND kind=$2',
            [user, kind],
          );
        if (kind !== 'reading')
          await manager.query(
            `DELETE FROM ${tables[kind]} WHERE "user"=$1${kind === 'wrong' || kind === 'favorite' ? ' AND folder=$2' : ''}`,
            kind === 'wrong' || kind === 'favorite' ? [user, kind] : [user],
          );
        await manager.query(
          'INSERT INTO study_record_resets ("user", kind, revision, cleared_at) VALUES ($1,$2,$3,$4) ON CONFLICT ("user", kind) DO UPDATE SET revision=EXCLUDED.revision, cleared_at=EXCLUDED.cleared_at',
          [user, kind, randomUUID(), clearedAt],
        );
      }
      return { pids: pids.map((row) => row.pid) };
    });
    await this.events.publish('study.records-cleared', {
      userUuid: user,
      kinds: unique,
      pids: result.pids,
    });
    return { cleared: unique, resets: await this.resets(user) };
  }
}
