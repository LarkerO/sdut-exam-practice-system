// src/question/question.controller

import { Controller, Get, Param, Query } from '@nestjs/common';
import { QuestionService } from './question.service';
import { ApiResponseUtil } from '../common/api.response';

// Keep the original single-value and -1 forms for cached clients.
function searchFilter(value: string): number[] | null {
  if (value === '-1' || value === '') return [];
  if (typeof value !== 'string' || !/^\d+(,\d+)*$/.test(value)) return null;
  const ids = [...new Set(value.split(',').map(Number))];
  return ids.every(Number.isSafeInteger) ? ids : null;
}

@Controller('question')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Get('catalog')
  async catalog() {
    return ApiResponseUtil.success(
      200,
      await this.questionService.getCatalog(),
    );
  }

  @Get('all')
  async getQuestions(
    @Query('course') course: number,
    @Query('subject') subject: number,
  ) {
    return ApiResponseUtil.success(
      200,
      await this.questionService.getQuestionsByCourseAndSubject(
        course,
        subject,
      ),
    );
  }

  @Get('practice')
  async getPractice(
    @Query('course') course: string,
    @Query('subject') subject: string,
    @Query('type') type: string = '-1',
    @Query('sort_column') sortColumn: string = 'pid',
    @Query('next_pid') queryNextPid?: string,
    @Query('prev_pid') queryPrevPid?: string,
    @Query('order') order: 'asc' | 'desc' | 'random' = 'asc',
    @Query('index') index?: string,
    @Query('categories') categories?: string,
    @Query('knowledge') knowledge?: string,
    @Query('random_seed') randomSeed?: string,
  ) {
    const courseNumber = parseInt(course, 10);
    const subjectNumber = parseInt(subject, 10);
    if (typeof type !== 'string' || !/^(?:-1|\d{1,3}(?:,\d{1,3}){0,31})$/.test(type)) {
      return ApiResponseUtil.error(400, 'invalid_params', 'Invalid question types.');
    }
    const types = type.split(',').map(Number);
    const startIndex = index ? parseInt(index, 10) : 0;
    const indexNumber = startIndex - 1 > 0 ? startIndex - 1 : 0;

    if (isNaN(courseNumber) || isNaN(subjectNumber) || subjectNumber < 1) {
      return ApiResponseUtil.error(
        400,
        'invalid_params',
        'course and subject must be numbers.',
      );
    }

    const sortOrder =
      order === 'random'
        ? 'RANDOM'
        : order.toUpperCase() === 'DESC'
          ? 'DESC'
          : 'ASC';
    const seed =
      typeof randomSeed === 'string' ? randomSeed.slice(0, 64) : 'default';

    const { questions, nextPid, prevPid, stat, sequence } =
      await this.questionService.getPracticeQuestions(
        courseNumber,
        subjectNumber,
        types.length === 1 ? types[0] : types,
        sortColumn,
        sortOrder,
        queryNextPid,
        queryPrevPid,
        !queryNextPid && !queryPrevPid ? indexNumber : 0,
        categories?.split('|').filter(Boolean).slice(0, 100),
        knowledge?.split('|').filter(Boolean).slice(0, 100),
        seed,
      );

    if (questions.length === 0) {
      return ApiResponseUtil.success(200, {
        questions: [],
        next_pid: null,
        prev_pid: null,
        stat,
        sequence: [],
      });
    }

    return ApiResponseUtil.success(200, {
      sequence,
      questions,
      next_pid: nextPid,
      prev_pid: prevPid,
      stat,
    });
  }

  @Get('test')
  async getTest() {
    /**
     * 以后有需要了再开发，先预留了
     */
    return ApiResponseUtil.error(404, 'still_developing', '别急');
  }

  @Get('info')
  async getStat() {
    return ApiResponseUtil.success(200, await this.questionService.getStat());
  }

  @Get('search')
  async searchQuestions(
    @Query('keyword') keyword: string,
    @Query('course') course: string = '-1',
    @Query('subject') subject: string = '-1',
    @Query('type') type: string = '-1',
    @Query('page') page: string = '1',
    @Query('page_size') pageSize: string = '10',
  ) {
    if (typeof keyword !== 'string' || !keyword.trim()) {
      return ApiResponseUtil.error(
        400,
        'invalid_params',
        'Keyword is required.',
      );
    }

    const courses = searchFilter(course);
    const types = searchFilter(type);
    const subjectNumber = Number(subject);
    const pageNumber = Number(page);
    const pageSizeNumber = Number(pageSize);

    if (
      !courses ||
      !types ||
      !Number.isSafeInteger(subjectNumber) ||
      !Number.isSafeInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isSafeInteger(pageSizeNumber) ||
      pageSizeNumber < 1 ||
      pageSizeNumber > 100
    ) {
      return ApiResponseUtil.error(
        400,
        'invalid_params',
        '搜索筛选或分页参数无效',
      );
    }

    const result = await this.questionService.searchQuestions(
      keyword,
      courses,
      subjectNumber,
      types,
      pageNumber,
      pageSizeNumber,
    );

    return ApiResponseUtil.success(200, result);
  }

  @Get(':pid')
  async getQuestion(@Param('pid') pid: string) {
    return ApiResponseUtil.success(
      200,
      await this.questionService.getQuestionByPid(pid),
    );
  }
}
