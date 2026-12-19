import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomUUID } from 'node:crypto';
import {
  assertStudyRevision,
  lockStudyRecords,
} from '../common/study-revision';

export interface SessionRequest {
  kind: 'attempts' | 'reading';
  action: 'list' | 'read' | 'write';
  id?: string;
  base?: string;
  payload?: Record<string, unknown>;
}

@Injectable()
export class SessionsService {
  constructor(private readonly database: DataSource) {}

  async sync(user: string, input: SessionRequest, revision?: string) {
    if (!input || !['reading', 'attempts'].includes(input.kind))
      throw new BadRequestException('记录类型无效');
    const { kind, action, id, payload, base } = input;
    return this.database.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      await assertStudyRevision(manager, user, kind, revision);
      if (action === 'list')
        return manager.query(
          'SELECT id, version FROM study_sessions WHERE "user"=$1 AND kind=$2' +
            (kind === 'reading'
              ? " ORDER BY (payload->>'updatedAt')::numeric DESC, id LIMIT 100"
              : ''),
          [user, kind],
        );
      if (typeof id !== 'string' || !/^[\w.-]{1,128}$/.test(id))
        throw new BadRequestException('记录编号无效');
      const key = [user, kind, id];
      if (action === 'read') {
        const [row] = await manager.query(
          'SELECT version, payload FROM study_sessions WHERE "user"=$1 AND kind=$2 AND id=$3',
          key,
        );
        return row ?? null;
      }
      if (
        action !== 'write' ||
        !payload ||
        payload.id !== id ||
        payload.owner !== user ||
        !Number.isFinite(payload.startedAt) ||
        !Number.isFinite(payload.elapsed) ||
        !Number.isInteger(payload.index) ||
        !payload.config ||
        typeof payload.config !== 'object' ||
        (kind === 'reading'
          ? !Array.isArray(payload.viewedPids) ||
            !Number.isFinite(payload.updatedAt)
          : !['instant', 'mock'].includes(String(payload.mode)) ||
            !Array.isArray(payload.questions) ||
            !payload.answers ||
            !payload.results)
      )
        throw new BadRequestException('学习记录格式无效');

      // Serialize with account resets. A retry after a lost response is idempotent.
      const json = JSON.stringify(payload);
      const [current] = await manager.query(
        'SELECT version, payload=$4::jsonb AS same FROM study_sessions WHERE "user"=$1 AND kind=$2 AND id=$3',
        [...key, json],
      );
      if (current?.same) return { version: current.version };
      if (current?.version !== base) return { conflict: true };
      const version = randomUUID();
      await manager.query(
        `INSERT INTO study_sessions ("user", kind, id, version, payload)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT ("user",kind,id) DO UPDATE SET version=EXCLUDED.version, payload=EXCLUDED.payload`,
        [...key, version, json],
      );
      return { version };
    });
  }
}
