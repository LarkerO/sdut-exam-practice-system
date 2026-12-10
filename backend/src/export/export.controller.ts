import {
  Controller,
  DefaultValuePipe,
  ParseIntPipe,
  ParseBoolPipe,
  Get,
  Query,
  Res,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ExportService } from './export.service';
import { generateExportDocument } from './export-worker';
import { ApiResponseUtil } from '../common/api.response';

@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('questions')
  async exportQuestions(
    @Query('count', new DefaultValuePipe(10), ParseIntPipe) count: number,
    @Query('course', new DefaultValuePipe(1), ParseIntPipe) course: number,
    @Query('subject', new DefaultValuePipe(0), ParseIntPipe) subject: number,
    @Query('includeImage', new DefaultValuePipe(true), ParseBoolPipe)
    includeImage: boolean,
    @Query('questionType', new DefaultValuePipe(-1), ParseIntPipe)
    questionType: number,
    @Query('includeAnswers', new DefaultValuePipe(true), ParseBoolPipe)
    includeAnswers: boolean,
    @Query('includeExplanations', new DefaultValuePipe(false), ParseBoolPipe)
    includeExplanations: boolean,
    @Res() res: Response,
  ) {
    const abort = new AbortController();
    const cancel = () => {
      if (!res.writableEnded) abort.abort();
    };
    res.once('close', cancel);
    try {
      const questions = await this.exportService.getRandomQuestions(
        count,
        course,
        subject,
        includeImage,
        questionType,
      );

      const buffer = await generateExportDocument(
        { questions, includeAnswers, includeExplanations },
        abort.signal,
      );
      if (abort.signal.aborted) return;

      // 构建文件名，包含筛选信息
      const timestamp = Date.now();
      const courseInfo = course > 0 ? `_c${course}` : '';
      const subjectInfo = subject > 0 ? `_s${subject}` : '';
      const imageInfo = !includeImage ? '_noimg' : '';
      const typeInfo = questionType >= 0 ? `_t${questionType}` : '';

      res.set({
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="questions${courseInfo}${subjectInfo}${imageInfo}${typeInfo}_${timestamp}.docx"`,
        'Content-Length': buffer.length,
      });

      res.end(buffer);
    } catch (error) {
      if (abort.signal.aborted) return;
      const status =
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;
      res
        .status(status)
        .json(
          ApiResponseUtil.error(
            status,
            'export_failed',
            error instanceof HttpException
              ? error.message
              : '导出失败，请稍后重试',
          ),
        );
    } finally {
      res.off('close', cancel);
    }
  }

  @Get('config')
  async getExportConfig() {
    try {
      const config = await this.exportService.getCoursesAndSubjects();
      return ApiResponseUtil.success(HttpStatus.OK, config);
    } catch (error) {
      throw new HttpException(
        ApiResponseUtil.error(
          HttpStatus.INTERNAL_SERVER_ERROR,
          'config_fetch_failed',
          'Failed to get export configuration: ' + error.message,
        ),
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
