import { Controller, Get, Post } from '@nestjs/common';
import { ApiResponseUtil } from './common/api.response';
import { appMeta } from './common/app-meta';
import { RedisCacheService } from './redis/redis.service';

@Controller('app-meta')
export class AppMetaController {
  constructor(private readonly redis: RedisCacheService) {}

  @Get('views')
  async views() {
    return ApiResponseUtil.success(200, await this.redis.dailyViews(false));
  }

  @Post('views')
  async recordView() {
    return ApiResponseUtil.success(200, await this.redis.dailyViews(true));
  }

  @Get()
  getMeta() {
    return ApiResponseUtil.success(200, appMeta());
  }
}
