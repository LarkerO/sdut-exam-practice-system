import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  HttpException,
} from '@nestjs/common';
import { Request } from 'express';
import { TokenGuard } from '../auth/token.guard';
import { AuthenticatedUser } from '../auth/token.service';
import { ApiResponseUtil } from '../common/api.response';
import { MemoryInput, MemoryService } from './memory.service';

@Controller('learning/memory')
@UseGuards(TokenGuard)
export class MemoryController {
  constructor(private readonly memory: MemoryService) {}
  private async respond<T>(action: () => Promise<T>) {
    try {
      return ApiResponseUtil.success(200, await action());
    } catch (error) {
      const status = error instanceof HttpException ? error.getStatus() : 503;
      throw new HttpException(
        ApiResponseUtil.error(
          status,
          status === 409 ? 'record_reset' : 'memory_unavailable',
          status === 409
            ? '记忆记录版本已变化，请同步后重新取题'
            : status === 503
              ? '记忆服务暂不可用，本机记录已保留'
              : '请检查记忆题型、答案与纠正记录',
        ),
        status,
      );
    }
  }
  @Get()
  async snapshot(@Req() request: Request) {
    return this.respond(() =>
      this.memory.snapshot(
        (request.user as AuthenticatedUser).uuid,
        request.get('X-Study-Revision'),
      ),
    );
  }
  @Post()
  async record(@Req() request: Request, @Body() body: MemoryInput) {
    return this.respond(() =>
      this.memory.record(
        (request.user as AuthenticatedUser).uuid,
        body,
        request.get('X-Study-Revision'),
      ),
    );
  }
}
