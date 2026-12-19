import {
  AnnotationsService,
  RecitationAnnotation,
} from './annotations.service';
import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  HttpException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Request } from 'express';
import { TokenGuard } from '../auth/token.guard';
import { AuthenticatedUser } from '../auth/token.service';
import { ApiResponseUtil } from '../common/api.response';
import { SessionsService, SessionRequest } from './sessions.service';
import { LearningService, AttemptInput } from './learning.service';

@Controller('learning')
@UseGuards(TokenGuard)
export class LearningController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly learning: LearningService,
    private readonly annotations: AnnotationsService,
  ) {}
  @Post('sessions')
  async syncSession(@Req() request: Request, @Body() body: SessionRequest) {
    return ApiResponseUtil.success(
      200,
      await this.sessions.sync(
        (request.user as AuthenticatedUser).uuid,
        body,
        request.get('X-Study-Revision'),
      ),
    );
  }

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
    } catch (error) {
      if (error instanceof HttpException) {
        const status = error.getStatus();
        throw new HttpException(
          ApiResponseUtil.error(
            status,
            status === 409 ? 'record_reset' : 'invalid_attempt',
            status === 409
              ? '学习记录版本已变化，请同步最新状态后重试'
              : '作答记录未保存，请检查题目与答案',
          ),
          status,
        );
      }
      throw new ServiceUnavailableException(
        ApiResponseUtil.error(
          503,
          'attempt_unavailable',
          '保存服务暂不可用，请稍后重试',
        ),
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
