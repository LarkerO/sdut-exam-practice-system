import { AnnotationsService } from './annotations.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../auth/token.module';
import { PracticeAttempt } from '../database/entities/practice_attempt.entity';
import { Question } from '../database/entities/question.entity';
import { LearningController } from './learning.controller';
import { SessionsService } from './sessions.service';
import { LearningService } from './learning.service';
import { LearningListener } from './learning.listener';
import { OjLearningListener } from './oj.listener';
import { MemoryController } from './memory.controller';
import { MemoryService } from './memory.service';

@Module({
  imports: [TypeOrmModule.forFeature([PracticeAttempt, Question]), TokenModule],
  controllers: [LearningController, MemoryController],
  providers: [
    LearningService,
    SessionsService,
    LearningListener,
    OjLearningListener,
    AnnotationsService,
    MemoryService,
  ],
})
export class LearningModule {}
