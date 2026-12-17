import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  ForbiddenException,
  Get,
  HttpCode,
  Injectable,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiResponseUtil } from '../common/api.response';
import { TokenGuard } from '../auth/token.guard';
import { TokenService, type AuthenticatedUser } from '../auth/token.service';
import { OjAdminService } from './oj-admin.service';

@Injectable()
export class OjAdminGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) throw new ForbiddenException('仅管理员可访问');
    try {
      const perm = await this.tokenService.getPermissionFromToken(token);
      if (perm < 10) throw new ForbiddenException('仅管理员可访问');
      return true;
    } catch (err) {
      if (err instanceof ForbiddenException) throw err;
      throw new ForbiddenException('仅管理员可访问');
    }
  }
}

const ok = (data: unknown) => ApiResponseUtil.success(200, data);
const adminUuid = (req: Request) => (req.user as AuthenticatedUser).uuid;

@UseGuards(TokenGuard, OjAdminGuard)
@Controller('oj/admin')
export class OjAdminController {
  constructor(private readonly admin: OjAdminService) {}

  @Get('overview')
  async overview() {
    return ok(await this.admin.overview());
  }

  @Get('submissions')
  async submissions(
    @Query('status') status?: string,
    @Query('verdict') verdict?: string,
    @Query('language') language?: string,
  ) {
    return ok(await this.admin.submissions({ status, verdict, language }));
  }

  @Post('pause')
  @HttpCode(200)
  async pause(
    @Req() req: Request,
    @Body() body: { paused: boolean; reason?: string },
  ) {
    return ok(
      await this.admin.setPaused(adminUuid(req), body?.paused, body?.reason),
    );
  }

  @Post('requeue-se')
  @HttpCode(200)
  async requeueSe(@Req() req: Request) {
    return ok(await this.admin.requeueSe(adminUuid(req)));
  }

  @Post('submissions/:id/requeue')
  @HttpCode(200)
  async requeueOne(@Req() req: Request, @Param('id') id: string) {
    return ok(await this.admin.requeueOne(adminUuid(req), id));
  }

  @Get('audit-logs')
  async auditLogs() {
    return ok(await this.admin.auditLogs());
  }
}
