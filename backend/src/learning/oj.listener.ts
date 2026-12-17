import {
  ConflictException,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EventBus, OjFinishedEvent } from '../common/events';
import {
  assertStudyRevision,
  lockStudyRecords,
} from '../common/study-revision';

@Injectable()
export class OjLearningListener implements OnModuleInit, OnModuleDestroy {
  private unsubscribe?: () => void;
  constructor(
    private db: DataSource,
    private events: EventBus,
  ) {}
  onModuleInit() {
    this.unsubscribe = this.events.subscribe('oj.finished', (event) =>
      this.record(event),
    );
  }
  onModuleDestroy() {
    this.unsubscribe?.();
  }
  private async record(e: OjFinishedEvent) {
    const saved = await this.db.transaction(async (m) => {
      await lockStudyRecords(m, e.userUuid);
      try {
        await assertStudyRevision(m, e.userUuid, 'attempts', e.studyRevision);
      } catch (err) {
        if (
          err instanceof ConflictException ||
          err instanceof UnauthorizedException
        )
          return false;
        throw err;
      }
      await m.query(
        `INSERT INTO practice_attempts ("user",event_id,pid,correct,self_assessed,answered_at)
 VALUES ($1,$2,$3,$4,false,$5) ON CONFLICT ("user",event_id) DO NOTHING`,
        [e.userUuid, e.submissionId, e.pid, e.correct, e.answeredAt],
      );
      return true;
    });
    if (saved)
      await this.events.publish('practice.recorded', {
        userUuid: e.userUuid,
        attemptId: e.submissionId,
        pid: e.pid,
        correct: e.correct,
      });
  }
}
