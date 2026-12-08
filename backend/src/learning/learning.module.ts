import { AnnotationsService } from './annotations.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../auth/token.module';
import { PracticeAttempt } from '../database/entities/practice_attempt.entity';
import { Question } from '../database/entities/question.entity';
import { LearningController } from './learning.controller';
import { LearningService } from './learning.service';
import { LearningListener } from './learning.listener';

@Module({
  imports: [TypeOrmModule.forFeature([PracticeAttempt, Question]), TokenModule],
  controllers: [LearningController],
  providers: [LearningService, LearningListener, AnnotationsService],
})
export class LearningModule {}
