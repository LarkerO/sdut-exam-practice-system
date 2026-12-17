import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PracticeAttempt } from '../database/entities/practice_attempt.entity';
import { Question } from '../database/entities/question.entity';
import {
  lockStudyRecords,
  assertStudyRevision,
} from '../common/study-revision';
import { EventBus } from '../common/events';

export interface AttemptInput {
  event_id: string;
  pid: string;
  answer?: string[] | string[][];
  self_correct?: boolean;
  answered_at: number;
}
const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, '');
const sorted = (values: string[]) =>
  JSON.stringify([...new Set(values)].sort());

@Injectable()
export class LearningService {
  constructor(
    @InjectRepository(PracticeAttempt)
    private readonly attempts: Repository<PracticeAttempt>,
    @InjectRepository(Question)
    private readonly questions: Repository<Question>,
    private readonly events: EventBus,
  ) {}
  async record(
    user: string,
    input: AttemptInput,
    revision?: string,
  ): Promise<void> {
    if (
      !input ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        input.event_id,
      ) ||
      typeof input.pid !== 'string' ||
      input.pid.length > 255 ||
      !Number.isSafeInteger(input.answered_at) ||
      input.answered_at < 0 ||
      input.answered_at > Date.now() + 300000
    )
      throw new BadRequestException('作答记录格式不合法');
    const question = await this.questions.findOneBy({
      pid: input.pid,
      status: true,
    });
    if (!question) throw new NotFoundException('题目不存在');
    if (question.type === 10 || question.type === 11)
      throw new BadRequestException('编程题须通过在线判题提交');
    let correct: boolean;
    if (question.type === 4) {
      if (typeof input.self_correct !== 'boolean')
        throw new BadRequestException('请提交主观题自评');
      correct = input.self_correct;
    } else {
      const answer = input.answer;
      if (
        !Array.isArray(answer) ||
        answer.length > 100 ||
        answer.some((value) =>
          Array.isArray(value)
            ? value.length > 100 ||
              value.some(
                (item) => typeof item !== 'string' || item.length > 10000,
              )
            : typeof value !== 'string' || value.length > 10000,
        )
      )
        throw new BadRequestException('答案格式不合法');
      if (question.type === 8)
        correct =
          answer.length === question.answer.length &&
          answer.every(
            (value, index) =>
              Array.isArray(value) &&
              sorted(value) === sorted(question.answer[index] as string[]),
          );
      else {
        if (answer.some(Array.isArray))
          throw new BadRequestException('答案格式不合法');
        correct =
          question.type === 3
            ? (question.answer as string[]).some(
                (value) =>
                  normalize(value) === normalize((answer as string[])[0] || ''),
              )
            : sorted(answer as string[]) ===
              sorted(question.answer as string[]);
      }
    }
    await this.attempts.manager.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      await assertStudyRevision(manager, user, 'attempts', revision);
      await manager
        .getRepository(PracticeAttempt)
        .createQueryBuilder()
        .insert()
        .values({
          user,
          event_id: input.event_id,
          pid: input.pid,
          correct,
          self_assessed: question.type === 4,
          answered_at: input.answered_at,
        })
        .orIgnore()
        .execute();
    });
    // Re-delivery repairs a failed listener without creating another attempt.
    await this.events.publish('practice.recorded', {
      userUuid: user,
      attemptId: input.event_id,
      pid: input.pid,
      correct,
    });
  }
  snapshot(user: string) {
    return this.attempts.find({
      where: { user },
      order: { answered_at: 'ASC', event_id: 'ASC' },
      select: ['event_id', 'pid', 'correct', 'self_assessed', 'answered_at'],
    });
  }
}
