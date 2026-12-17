import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Question } from '../database/entities/question.entity';
import { EventBus } from '../common/events';
import {
  assertStudyRevision,
  lockStudyRecords,
} from '../common/study-revision';
import { MemoryAttempt, memoryStates } from './memory-scheduler';

export interface MemoryInput {
  event_id: string;
  pid: string;
  answer: string[];
  answered_at: number;
  kind: 'attempt' | 'correction' | 'dismiss';
  correction_of?: string;
}
const uuid = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
const normalized = (values: string[]) =>
  JSON.stringify([...new Set(values)].sort());

@Injectable()
export class MemoryService {
  constructor(
    private readonly database: DataSource,
    private readonly events: EventBus,
  ) {}

  async snapshot(user: string, revision?: string): Promise<MemoryAttempt[]> {
    return this.database.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      await assertStudyRevision(manager, user, 'memory', revision);
      const rows: { data: MemoryAttempt }[] = await manager.query(
        'SELECT data FROM memory_attempts WHERE "user"=$1 ORDER BY (data->>\'answered_at\')::bigint, event_id',
        [user],
      );
      return rows.map((row) => row.data);
    });
  }

  async record(user: string, input: MemoryInput, revision?: string) {
    if (
      !input ||
      !uuid(input.event_id) ||
      typeof input.pid !== 'string' ||
      !input.pid.length ||
      input.pid.length > 255 ||
      !Number.isSafeInteger(input.answered_at) ||
      input.answered_at < 0 ||
      input.answered_at > Date.now() + 300000 ||
      !['attempt', 'correction', 'dismiss'].includes(input.kind) ||
      !Array.isArray(input.answer) ||
      input.answer.length > 100 ||
      input.answer.some(
        (value) => typeof value !== 'string' || value.length > 10000,
      ) ||
      (input.kind !== 'attempt' && !uuid(input.correction_of))
    )
      throw new BadRequestException('记忆作答格式不合法');

    const saved = await this.database.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      await assertStudyRevision(manager, user, 'memory', revision);
      const [existing]: { data: MemoryAttempt }[] = await manager.query(
        'SELECT data FROM memory_attempts WHERE "user"=$1 AND event_id=$2',
        [user, input.event_id],
      );
      if (existing) return existing.data;
      const question = await manager
        .getRepository(Question)
        .findOneBy({ pid: input.pid, status: true });
      if (!question || ![0, 1, 2].includes(question.type))
        throw new BadRequestException('记忆模式仅支持单选、多选和判断题');
      const correct =
        input.kind !== 'dismiss' &&
        normalized(input.answer) === normalized(question.answer as string[]);
      if (input.kind !== 'attempt') {
        const [original]: { data: MemoryAttempt }[] = await manager.query(
          'SELECT data FROM memory_attempts WHERE "user"=$1 AND event_id=$2',
          [user, input.correction_of],
        );
        if (
          (input.kind === 'correction' && !correct) ||
          (input.kind === 'dismiss' && input.answer.length !== 0) ||
          !original ||
          original.data.kind !== 'attempt' ||
          original.data.correct ||
          original.data.pid !== input.pid ||
          input.answered_at < original.data.answered_at
        )
          throw new BadRequestException('请核对原错题记录和操作内容');
      }
      const event: MemoryAttempt = {
        event_id: input.event_id,
        pid: question.pid,
        course: question.course,
        subject: question.subject,
        type: question.type,
        answer: input.answer,
        correct,
        answered_at: input.answered_at,
        kind: input.kind,
        ...(input.kind !== 'attempt'
          ? { correction_of: input.correction_of }
          : {}),
      };
      await manager.query(
        'INSERT INTO memory_attempts ("user",event_id,data) VALUES ($1,$2,$3)',
        [user, event.event_id, event],
      );
      const rows: { data: MemoryAttempt }[] = await manager.query(
        'SELECT data FROM memory_attempts WHERE "user"=$1 AND data->>\'pid\'=$2',
        [user, event.pid],
      );
      const state = memoryStates(rows.map((row) => row.data))[0];
      await manager.query(
        `INSERT INTO memory_states ("user",pid,data) VALUES ($1,$2,$3)
        ON CONFLICT ("user",pid) DO UPDATE SET data=EXCLUDED.data`,
        [user, event.pid, state],
      );
      return event;
    });
    await this.events.publish('memory.recorded', {
      userUuid: user,
      attemptId: saved.event_id,
      pid: saved.pid,
      correct: saved.correct,
      kind: saved.kind,
    });
    return saved;
  }
}
