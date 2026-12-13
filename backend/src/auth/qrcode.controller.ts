import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseUtil } from '../common/api.response';
import { TokenGuard } from './token.guard';
import { AuthenticatedUser } from './token.service';
import { QrLoginError, QrLoginService } from './qrcode.service';

@Controller('auth/qrcode')
@UseGuards(TokenGuard)
export class QrLoginController {
  constructor(private readonly qrcodes: QrLoginService) {}
  private async respond(response: Response, operation: () => Promise<unknown>) {
    response.setHeader('Cache-Control', 'no-store');
    try {
      return ApiResponseUtil.success(200, await operation());
    } catch (error) {
      return error instanceof QrLoginError
        ? ApiResponseUtil.error(400, error.code, error.message)
        : ApiResponseUtil.error(
            503,
            'qrcode_unavailable',
            '扫码登录服务暂不可用，请稍后重试',
          );
    }
  }
  @Get('config')
  config(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.respond(response, () =>
      this.qrcodes.status((request.user as AuthenticatedUser).uuid),
    );
  }
  @Post('scan')
  scan(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { qrcode?: unknown },
  ) {
    return this.respond(response, () =>
      this.qrcodes.scan((request.user as AuthenticatedUser).uuid, body?.qrcode),
    );
  }
  @Post('confirm')
  confirm(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { challenge?: unknown },
  ) {
    return this.respond(response, () =>
      this.qrcodes.decide(
        (request.user as AuthenticatedUser).uuid,
        body?.challenge,
        'confirm',
      ),
    );
  }
  @Post('cancel')
  cancel(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { challenge?: unknown },
  ) {
    return this.respond(response, () =>
      this.qrcodes.decide(
        (request.user as AuthenticatedUser).uuid,
        body?.challenge,
        'cancel',
      ),
    );
  }
}
