import {
  ArgumentsHost,
  Body,
  Catch,
  Controller,
  Delete,
  ExceptionFilter,
  Get,
  HttpException,
  HttpCode,
  Param,
  Post,
  Req,
  UseFilters,
  UseGuards,
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { timingSafeEqual } from 'node:crypto';
import type { ExamBatchSubmitInput, SubmissionInput } from '@sdut/oj-contracts';
import type {
  Claim,
  Completion,
  EngineReport,
  Lease,
} from '@sdut/oj-contracts/worker';
import { ApiResponseUtil } from '../common/api.response';
import { TokenGuard } from '../auth/token.guard';
import type { AuthenticatedUser } from '../auth/token.service';
import { OjService, enabled } from './oj.service';
import { OjDispatchService } from './oj-dispatch.service';

@Catch(HttpException)
class OjErrors implements ExceptionFilter {
  catch(e: HttpException, host: ArgumentsHost) {
    const status = e.getStatus();
    host
      .switchToHttp()
      .getResponse()
      .status(status)
      .json(
        status === 200
          ? e.getResponse()
          : ApiResponseUtil.error(status, 'oj_error', e.message),
      );
  }
}
const ok = (data: unknown) => ApiResponseUtil.success(200, data);
const user = (req: Request) => (req.user as AuthenticatedUser).uuid;

@UseGuards(TokenGuard)
@UseFilters(OjErrors)
@Controller('oj')
export class OjController {
  constructor(
    private oj: OjService,
    private dispatch: OjDispatchService,
  ) {}
  @Get('status') async status() {
    return ok(await this.dispatch.status());
  }
  @Get('problems/:code') async problem(@Param('code') code: string) {
    return ok(await this.oj.problem(code));
  }
  @Post('submissions')
  @HttpCode(200)
  async submit(@Req() req: Request, @Body() input: SubmissionInput) {
    return ok(
      await this.oj.submit(user(req), input, req.get('X-Study-Revision')),
    );
  }
  @Get('submissions/summary') async summary(@Req() req: Request) {
    return ok(await this.oj.summary(user(req)));
  }
  @Get('submissions/:id') async detail(
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    return ok(await this.oj.detail(user(req), id));
  }
  @Delete('submissions') async removeAll(@Req() req: Request) {
    return ok(await this.oj.removeAll(user(req)));
  }
  @Delete('submissions/:id') async removeOne(
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    return ok(await this.oj.removeOne(user(req), id));
  }
  @Get('submissions') async history(@Req() req: Request) {
    return ok(await this.oj.history(user(req)));
  }
  @Get('problems/:code/history') async byProblem(
    @Req() req: Request,
    @Param('code') code: string,
  ) {
    return ok(await this.oj.history(user(req), code));
  }
  @Post('exams/:sessionId/batch-submit')
  @HttpCode(200)
  async batchSubmitExam(
    @Req() req: Request,
    @Param('sessionId') sessionId: string,
    @Body() body: ExamBatchSubmitInput,
  ) {
    return ok(
      await this.oj.batchSubmitExam(
        user(req),
        sessionId,
        body,
        req.get('X-Study-Revision'),
      ),
    );
  }
  @Get('exams/:sessionId/summary') async examSummary(
    @Req() req: Request,
    @Param('sessionId') sessionId: string,
  ) {
    return ok(await this.oj.examSummary(user(req), sessionId));
  }
  @Post('exams/:sessionId/requeue-se')
  @HttpCode(200)
  async requeueExamSe(
    @Req() req: Request,
    @Param('sessionId') sessionId: string,
  ) {
    return ok(await this.oj.requeueExamSe(user(req), sessionId));
  }
}

@Injectable()
class WorkerGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const supplied = Buffer.from(
      ctx.switchToHttp().getRequest<Request>().get('Authorization') || '',
    );
    const expected = Buffer.from('Bearer ' + process.env.OJ_WORKER_TOKEN);
    if (
      !enabled() ||
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    )
      throw new UnauthorizedException('判题节点认证失败');
    return true;
  }
}
@UseFilters(OjErrors)
@UseGuards(WorkerGuard)
@Controller('internal/oj')
export class WorkerController {
  constructor(private dispatch: OjDispatchService) {}
  @Post('engine')
  @HttpCode(200)
  async engine(@Body() b: EngineReport) {
    return ok(await this.dispatch.engine(b));
  }
  @Post('claim')
  @HttpCode(200)
  async claim(@Body() b: Claim, @Req() req: Request) {
    return ok(await this.dispatch.claim(b, () => req.socket.destroyed));
  }
  @Post('heartbeat')
  @HttpCode(200)
  async heartbeat(@Body() b: Lease) {
    return ok(await this.dispatch.heartbeat(b));
  }
  @Post('complete')
  @HttpCode(200)
  async complete(@Body() b: Completion) {
    return ok(await this.dispatch.complete(b));
  }
  @Post('fail')
  @HttpCode(200)
  async fail(@Body() b: Lease) {
    return ok(await this.dispatch.fail(b));
  }
}
