import { Controller, Get } from '@nestjs/common';
import { ApiResponseUtil } from './common/api.response';
import { appMeta } from './common/app-meta';

@Controller('app-meta')
export class AppMetaController {
  @Get()
  getMeta() {
    return ApiResponseUtil.success(200, appMeta());
  }
}
