import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from '../database/entities/question.entity';
import { EventBus } from '../common/events';

@Injectable()
export class LearningListener implements OnModuleInit, OnModuleDestroy {
  private unsubscribe?: () => void;
  constructor(
    private readonly events: EventBus,
    @InjectRepository(Question)
    private readonly questions: Repository<Question>,
  ) {}
  onModuleInit() {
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
  }
}
