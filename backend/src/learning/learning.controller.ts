import {
  AnnotationsService,
  RecitationAnnotation,
} from './annotations.service';
import { Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { TokenGuard } from '../auth/token.guard';
import { AuthenticatedUser } from '../auth/token.service';
import { ApiResponseUtil } from '../common/api.response';
import { LearningService, AttemptInput } from './learning.service';

@Controller('learning')
@UseGuards(TokenGuard)
export class LearningController {
  constructor(
    private readonly learning: LearningService,
    private readonly annotations: AnnotationsService,
  ) {}
  @Get('annotations')
  async getAnnotations(@Req() request: Request) {
    return ApiResponseUtil.success(
      200,
      await this.annotations.snapshot((request.user as AuthenticatedUser).uuid),
    );
  }
  @Post('annotations')
  async saveAnnotation(
    @Req() request: Request,
    @Body() body: RecitationAnnotation,
  ) {
    await this.annotations.save(
      (request.user as AuthenticatedUser).uuid,
      body,
      request.get('X-Study-Revision'),
    );
    return ApiResponseUtil.success(200, { saved: true });
  }
  @Post('attempts')
  async record(@Req() request: Request, @Body() body: AttemptInput) {
    try {
      await this.learning.record(
        (request.user as AuthenticatedUser).uuid,
        body,
        request.get('X-Study-Revision'),
      );
      return ApiResponseUtil.success(200, { saved: true });
    } catch {
      return ApiResponseUtil.error(
        400,
        'invalid_attempt',
        '作答记录未保存，请检查题目与答案',
      );
    }
  }
  @Get('attempts')
  async snapshot(@Req() request: Request) {
    return ApiResponseUtil.success(
      200,
      await this.learning.snapshot((request.user as AuthenticatedUser).uuid),
    );
  }
}
