import { Controller, Get, Post, Req, UseGuards, Body } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Request } from 'express';
import { ApiResponseUtil } from '../common/api.response';
import { UserService } from './user.service';
import { TokenGuard } from '../auth/token.guard';
import { AuthenticatedUser } from '../auth/token.service';
import { UserSetting } from '../database/entities/user_setting.entity';
import { DoneQuestion } from '../database/entities/done_question.entity';
import { StarQuestion } from '../database/entities/star_question.entity';
import { Question } from '../database/entities/question.entity';
import { User } from '../database/entities/user.entity';
import { UnauthorizedException } from '@nestjs/common';

import { StudyRecordsService } from './study-records.service';
import { PersonalInformationService } from './personal-information.service';
import {
  assertStudyRevision,
  lockStudyRecords,
  StudyRecordKind,
} from '../common/study-revision';

interface ProgressInput {
  pid: string[];
  type?: 'delete';
}
@Controller('user')
@UseGuards(TokenGuard)
export class UserController {
  constructor(
    private readonly users: UserService,
    private readonly records: StudyRecordsService,
    private readonly personalInformation: PersonalInformationService,
    @InjectRepository(UserSetting)
    private readonly settings: Repository<UserSetting>,
    @InjectRepository(DoneQuestion)
    private readonly done: Repository<DoneQuestion>,
    @InjectRepository(StarQuestion)
    private readonly stars: Repository<StarQuestion>,
    @InjectRepository(Question)
    private readonly questions: Repository<Question>,
  ) {}
  @Post('consent/withdraw')
  async withdrawConsent(@Req() request: Request) {
    await this.users.deleteUser((request.user as AuthenticatedUser).uuid);
    return ApiResponseUtil.success(200, { deleted: true });
  }
  @Get('personal-information')
  async information(@Req() request: Request) {
    request.res?.setHeader('Cache-Control', 'no-store');
    return ApiResponseUtil.success(
      200,
      await this.personalInformation.snapshot(
        (request.user as AuthenticatedUser).uuid,
      ),
    );
  }
  @Get('record-resets')
  async recordResets(@Req() request: Request) {
    request.res?.setHeader('Cache-Control', 'no-store');
    return ApiResponseUtil.success(
      200,
      await this.records.resets((request.user as AuthenticatedUser).uuid),
    );
  }
  @Post('records/clear')
  async clearRecords(
    @Req() request: Request,
    @Body() body: { kinds?: StudyRecordKind[] },
  ) {
    return ApiResponseUtil.success(
      200,
      await this.records.clear(
        (request.user as AuthenticatedUser).uuid,
        body?.kinds,
      ),
    );
  }

  @Get('profile')
  async profile(@Req() request: Request) {
    request.res?.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const current = await this.done
      .createQueryBuilder('d')
      .innerJoin(Question, 'q', 'q.pid=d.pid AND q.status=true')
      .where('d.user=:uuid', { uuid: user.uuid })
      .getCount();
    const total = await this.questions.countBy({ status: true });
    return ApiResponseUtil.success(200, {
      ...user,
      last_login: new Date(user.last_login).getTime(),
      reg_date: new Date(user.reg_date).getTime(),
      user_progress: { current, total },
    });
  }
  @Post('nick')
  async nick(@Req() request: Request, @Body() body: { nick?: string }) {
    if (
      typeof body.nick !== 'string' ||
      !body.nick.trim() ||
      body.nick.length > 100
    )
      return ApiResponseUtil.error(
        400,
        'invalid_nick',
        '昵称须为 1–100 个字符',
      );
    await this.users.updateNick(
      (request.user as AuthenticatedUser).uuid,
      body.nick.trim(),
    );
    return ApiResponseUtil.success(200, { nick: body.nick.trim() });
  }
  @Get('progress')
  async progress(@Req() request: Request) {
    request.res?.setHeader('Cache-Control', 'no-store');
    const records = await this.done.findBy({
      user: (request.user as AuthenticatedUser).uuid,
    });
    return ApiResponseUtil.success(
      200,
      records.map((item) => ({
        pid: item.pid,
        course: item.course,
        subject: item.subject,
        type: item.type,
        time: String(item.done_time),
      })),
    );
  }
  @Get('star')
  async star(@Req() request: Request) {
    return this.readStars(request, 'wrong');
  }
  @Get('favorite')
  async favorite(@Req() request: Request) {
    return this.readStars(request, 'favorite');
  }
  private async readStars(request: Request, folder: 'wrong' | 'favorite') {
    request.res?.setHeader('Cache-Control', 'no-store');
    const records = await this.stars.findBy({
      user: (request.user as AuthenticatedUser).uuid,
      folder,
    });
    return ApiResponseUtil.success(
      200,
      records.map((item) => ({
        pid: item.pid,
        course: item.course,
        subject: item.subject,
        type: item.type,
        time: String(item.stared_time),
      })),
    );
  }
  private valid(body: ProgressInput): boolean {
    return (
      !!body &&
      Array.isArray(body.pid) &&
      body.pid.length <= 2000 &&
      body.pid.every(
        (pid) => typeof pid === 'string' && pid.length > 0 && pid.length <= 255,
      ) &&
      (body.type === undefined || body.type === 'delete')
    );
  }
  @Post('progress')
  async saveProgress(@Req() request: Request, @Body() body: ProgressInput) {
    return this.save(request, body, false);
  }
  @Post('star')
  async saveStar(@Req() request: Request, @Body() body: ProgressInput) {
    return this.save(request, body, true);
  }
  @Post('favorite')
  async saveFavorite(@Req() request: Request, @Body() body: ProgressInput) {
    return this.save(request, body, true, 'favorite');
  }
  private async save(
    request: Request,
    body: ProgressInput,
    star: boolean,
    folder: 'wrong' | 'favorite' = 'wrong',
  ) {
    if (!this.valid(body))
      return ApiResponseUtil.error(
        400,
        'invalid_progress',
        '题目编号列表不合法',
      );
    const user = (request.user as AuthenticatedUser).uuid;
    const pids = [...new Set(body.pid)];
    if (!pids.length)
      return ApiResponseUtil.success(200, {
        saved: 0,
        accepted: [],
        rejected: [],
      });
    const accepted = await this.questions.manager.transaction(
      async (manager) => {
        await manager.query(
          'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
          ['progress:' + user],
        );
        await assertStudyRevision(
          manager,
          user,
          star ? folder : 'progress',
          request.get('X-Study-Revision'),
        );
        if (body.type === 'delete') {
          if (star)
            await manager.delete(StarQuestion, {
              user,
              pid: In(pids),
              folder,
            });
          else await manager.delete(DoneQuestion, { user, pid: In(pids) });
          return pids;
        }
        const existing = star
          ? await manager.findBy(StarQuestion, {
              user,
              pid: In(pids),
              folder,
            })
          : await manager.findBy(DoneQuestion, { user, pid: In(pids) });
        const known = new Set(existing.map((item) => item.pid));
        const questions = await manager.findBy(Question, {
          pid: In(pids),
          status: true,
        });
        const records = questions
          .filter((question) => !known.has(question.pid))
          .map((question) => ({
            user,
            pid: question.pid,
            course: question.course,
            subject: question.subject,
            type: question.type,
          }));
        const accepted = pids.filter(
          (pid) =>
            known.has(pid) ||
            questions.some((question) => question.pid === pid),
        );
        if (!records.length) return accepted;
        if (star)
          await manager.insert(
            StarQuestion,
            records.map((record) => ({
              ...record,
              folder,
              stared_time: Date.now(),
            })),
          );
        else
          await manager.insert(
            DoneQuestion,
            records.map((record) => ({ ...record, done_time: Date.now() })),
          );
        return accepted;
      },
    );
    return ApiResponseUtil.success(200, {
      saved: true,
      accepted,
      rejected: pids.filter((pid) => !accepted.includes(pid)),
    });
  }
  @Get('setting')
  async setting(@Req() request: Request) {
    request.res?.setHeader('Cache-Control', 'no-store');
    const user = (request.user as AuthenticatedUser).uuid;
    const template = await this.users.userSettingTemplate(user);
    const stored = await this.settings.findOneBy({ user });
    const setting = { ...template };
    for (const key of Object.keys(template))
      if (
        stored?.setting &&
        typeof stored.setting[key] === typeof template[key]
      )
        setting[key] = stored.setting[key];
    return ApiResponseUtil.success(200, setting);
  }
  @Post('setting')
  async saveSetting(
    @Req() request: Request,
    @Body() body: Record<string, unknown>,
  ) {
    const user = (request.user as AuthenticatedUser).uuid;
    const template = await this.users.userSettingTemplate(user);
    if (!body || Array.isArray(body))
      return ApiResponseUtil.error(400, 'invalid_setting', '设置不合法');
    const previous = await this.settings.findOneBy({ user });
    const setting = { ...(previous?.setting || {}) };
    for (const key of Object.keys(template))
      if (key in body) {
        if (typeof body[key] !== typeof template[key])
          return ApiResponseUtil.error(
            400,
            'invalid_setting',
            '设置类型不合法',
          );
        setting[key] = body[key];
      }
    setting.show_name = 'nick';
    setting.show_user_stat = false;
    await this.settings.manager.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      if (!(await manager.existsBy(User, { uuid: user })))
        throw new UnauthorizedException();
      await manager.save(UserSetting, {
        user,
        setting,
        last_modified: new Date(),
      });
    });
    return ApiResponseUtil.success(200, { saved: true });
  }
}
