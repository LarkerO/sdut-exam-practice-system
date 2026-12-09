import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from '../database/entities/question.entity';
import { EventBus } from '../common/events';

@Injectable()
export class LearningListener implements OnModuleInit, OnModuleDestroy {
  private unsubscribe?: () => void;
  private unsubscribeCleared?: () => void;
  constructor(
    private readonly events: EventBus,
    @InjectRepository(Question)
    private readonly questions: Repository<Question>,
  ) {}
  onModuleInit() {
    this.unsubscribeCleared = this.events.subscribe(
      'study.records-cleared',
      async (event) => {
        if (!event.kinds.includes('attempts')) return;
        for (let i = 0; i < event.pids.length; i += 1000)
          await this.questions.query(
            'UPDATE questions q SET done_count=(SELECT count(*) FROM practice_attempts WHERE pid=q.pid), incorrect_count=(SELECT count(*) FROM practice_attempts WHERE pid=q.pid AND correct=false) WHERE q.pid=ANY($1::varchar[])',
            [event.pids.slice(i, i + 1000)],
          );
      },
    );
    this.unsubscribe = this.events.subscribe(
      'practice.recorded',
      async (event) => {
        // Recompute instead of incrementing: safe if an event is delivered again.
        await this.questions.manager.transaction(async (manager) => {
          await manager.query(
            'SELECT pid FROM questions WHERE pid=$1 FOR UPDATE',
            [event.pid],
          );
          await manager.query(
            `UPDATE questions SET done_count=(SELECT count(*) FROM practice_attempts WHERE pid=$1), incorrect_count=(SELECT count(*) FROM practice_attempts WHERE pid=$1 AND correct=false) WHERE pid=$1`,
            [event.pid],
          );
        });
      },
    );
  }
  onModuleDestroy() {
    this.unsubscribe?.();
    this.unsubscribeCleared?.();
  }
}
