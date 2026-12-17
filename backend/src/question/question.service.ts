// src/question/question.service

import { culturalSubjects } from '../common/question-subjects';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { disabledOjQuestionTypes } from '../common/oj-languages';
import { indexQuestion, searchBank, SearchDocument } from './question-search';
import { isEqual } from 'lodash';

import { Question } from '../database/entities/question.entity';
import { UpdatedQuestion } from '../database/entities/updated_question.entity';
import { RequestInfo } from '../database/entities/request_info.entity';

import { fetchExamQuestions } from '../api/api';
import config from '../config/config';

@Injectable()
export class QuestionService {
  constructor(
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,

    @InjectRepository(RequestInfo)
    private requestInfoRepository: Repository<RequestInfo>,

    @InjectRepository(UpdatedQuestion)
    private updatedQuestionRepository: Repository<UpdatedQuestion>,
  ) {}

  private allowedTypeWhere() {
    const disabled = disabledOjQuestionTypes();
    return disabled.length ? { type: Not(In(disabled)) } : {};
  }

  getCatalog() {
    return this.questionsRepository.find({
      where: { status: true, ...this.allowedTypeWhere() },
      select: [
        'pid',
        'course',
        'subject',
        'type',
        'category',
        'knowledge_label',
      ],
    });
  }

  // 获取单个题目
  async getQuestionByPid(pid: string): Promise<Question> {
    const question = await this.questionsRepository.findOne({ where: { pid } });
    if (question && disabledOjQuestionTypes().includes(question.type)) {
      return null;
    }
    return question;
  }

  // 根据课程和科目获取题目
  async getQuestionsByCourseAndSubject(
    course: number = 1,
    subject: number = 1,
  ): Promise<Question[]> {
    return await this.questionsRepository.find({
      where: { course, subject, ...this.allowedTypeWhere() },
    });
  }

  // 处理题目
  async processQuestions(courseType: number, userId: string): Promise<boolean> {
    const rawData = await fetchExamQuestions(courseType, userId);

    if (!rawData || !rawData.list || !Array.isArray(rawData.list)) {
      return false;
    }

    const dtnameList = rawData.list;

    for (const dtname of dtnameList) {
      const dtlx = dtname.dtlx ? parseInt(dtname.dtlx, 10) : 0;

      if (!Array.isArray(dtname.xtlist)) {
        continue;
      }

      let subject = 0;
      if (courseType === 1) {
        if (dtname.dtname.includes('语文')) {
          subject = 1;
        } else if (dtname.dtname.includes('数学')) {
          subject = 2;
        } else if (dtname.dtname.includes('英语')) {
          subject = 3;
        } else if (dtname.dtname.includes('政治')) {
          subject = 4;
        }
      }

      for (const question of dtname.xtlist) {
        const existingQuestion = await this.questionsRepository.findOne({
          where: { pid: question.pid },
        });

        const parsedOptions = this.parseOptions(question.list);

        let parsedAnswer: string[] | string[][] = [];
        if (dtlx === 8 && Array.isArray(question.list)) {
          parsedAnswer = this.parseSubAnswers(question.list);
        } else if (question.zqda) {
          parsedAnswer = this.parseAnswer(question.zqda, question.list, false);
        }

        const hasSubOptions = dtlx === 8;
        const subOptions = hasSubOptions
          ? this.parseSubOptions(question.list)
          : null;

        if (courseType === 2) {
          const requestInfo = await this.requestInfoRepository.findOne({
            where: { course: courseType, subject: question.subject },
          });
          subject = requestInfo ? requestInfo.subject : 0;
        }

        const questionData = {
          unique_code: this.generateUniqueCode(),
          pid: question.pid,
          content: question.tg,
          type: dtlx,
          options: parsedOptions,
          sub_options: subOptions,
          answer: parsedAnswer,
          subject,
          course: courseType,
          created_time: this.parseTimestamp(question.tjsj),
          updated_time: this.parseTimestamp(question.xgsj),
          crawl_time: Date.now(),
          done_count: existingQuestion ? existingQuestion.done_count : 0,
          incorrect_count: existingQuestion
            ? existingQuestion.incorrect_count
            : 0,
          status: true,
          crawl_count: existingQuestion ? existingQuestion.crawl_count : 1,
        };

        if (existingQuestion) {
          if (this.isQuestionUpdated(existingQuestion, questionData)) {
            await this.questionsRepository.update(
              { pid: question.pid },
              questionData,
            );
            this.searchIndex = undefined;
          }
          await this.incrementCrawlCount(question.pid);
        } else {
          await this.questionsRepository.save(questionData);
          this.searchIndex = undefined;
        }
      }
    }

    return true;
  }

  // 解析选项，包含选项号和选项ID
  private parseOptions(optionList: any[]): any {
    if (optionList.some((option) => Array.isArray(option.list))) {
      return null;
    }

    return optionList.map((option) => ({
      id: option.id,
      xx: option.xx,
      txt: option.txt,
    }));
  }

  // 解析答案
  private parseAnswer(
    zqda: string,
    optionList: any[],
    hasSubOptions: boolean,
  ): string[] | string[][] {
    const answerIds = zqda.split(',').map((id) => id);

    if (hasSubOptions) {
      return answerIds.map((id) => [id]);
    }

    return answerIds;
  }

  // 解析子题目的答案
  private parseSubAnswers(subOptionList: any[]): string[][] {
    return subOptionList.map((subOption) => {
      if (subOption.da) {
        const answerId = subOption.da.toString();
        return [answerId];
      }
      return null;
    });
  }

  // 解析子选项
  private parseSubOptions(subOptionList: any[]): any {
    if (!Array.isArray(subOptionList)) {
      return null;
    }

    return subOptionList.map((subOption) => ({
      tg: subOption.tg,
      list: this.parseOptions(subOption.list),
    }));
  }

  // 生成唯一的题目编码
  private generateUniqueCode(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  // 解析时间戳
  private parseTimestamp(timeObj: any): number {
    return timeObj.time;
  }

  // 检查题目是否更新
  private async isQuestionUpdated(
    existing: Question,
    newData: Partial<Question>,
  ): Promise<boolean> {
    const isUpdated =
      !isEqual(existing.content, newData.content) ||
      !isEqual(
        JSON.stringify(existing.options),
        JSON.stringify(newData.options),
      ) ||
      !isEqual(existing.answer, newData.answer);

    if (isUpdated) {
      await this.saveUpdatedQuestion(existing);
    }

    return isUpdated;
  }

  // 保存更新的题目信息
  private async saveUpdatedQuestion(existingQuestion: Question): Promise<void> {
    const updatedQuestion = this.updatedQuestionRepository.create({
      pid: existingQuestion.pid,
      unique_code: existingQuestion.unique_code,
      type: existingQuestion.type,
      subject: existingQuestion.subject,
      course: existingQuestion.course,
      updated_time: Date.now(),
    });

    await this.updatedQuestionRepository.save(updatedQuestion);
  }

  // 增加爬取计数
  private async incrementCrawlCount(pid: string): Promise<void> {
    await this.questionsRepository.increment({ pid }, 'crawl_count', 1);
  }

  // 统计信息
  async getStat() {
    const disabledTypes = disabledOjQuestionTypes();
    const typeFilter = disabledTypes.length
      ? { type: Not(In(disabledTypes)) }
      : {};
    const getQuestionTypes = async (course: number, subject: number) => {
      const qb = this.questionsRepository
        .createQueryBuilder('question')
        .select('question.type')
        .where('question.course = :course', { course })
        .andWhere('question.subject = :subject', { subject });
      if (disabledTypes.length) {
        qb.andWhere('question.type NOT IN (:...disabledTypes)', {
          disabledTypes,
        });
      }
      const types = await qb.groupBy('question.type').getRawMany();

      const questionTypes = await Promise.all(
        types.map(async (typeData) => {
          const type = typeData.question_type;
          const count = await this.questionsRepository.count({
            where: { course, subject, type },
          });
          return { type, count };
        }),
      );

      return questionTypes;
    };

    const culturalLessonStat = (
      await Promise.all(
        culturalSubjects.map(async (lesson) => ({
          ...lesson,
          count: await this.questionsRepository.count({
            where: { course: 1, subject: lesson.subject, ...typeFilter },
          }),
          question_types: await getQuestionTypes(1, lesson.subject),
        })),
      )
    ).filter((lesson) => lesson.count > 0);

    const professionLessons = await this.requestInfoRepository.find({
      where: { course: 2 },
    });

    const professionLessonStat = [];

    for (const profession of professionLessons) {
      const professionId = profession.profession_id;
      const professionName = profession.profession_name;
      const subjectId = profession.subject;

      const count = await this.questionsRepository.count({
        where: { course: 2, subject: subjectId, ...typeFilter },
      });

      const questionTypes = await getQuestionTypes(2, subjectId);

      professionLessonStat.push({
        subject: subjectId,
        id: professionId,
        name: professionName,
        count: count,
        question_types: questionTypes,
      });
    }

    const examTime = config().exam_info.exam_time;
    const examTrust = config().exam_info.exam_trust;

    return {
      cultural_lesson: culturalLessonStat,
      profession_lesson: professionLessonStat,
      exam_info: {
        exam_time: examTime,
        exam_trust: examTrust,
      },
    };
  }

  // 刷题信息
  async getPracticeQuestions(
    course: number,
    subject: number,
    type: number | number[] = -1,
    sortColumn: string = 'pid',
    order: 'ASC' | 'DESC' | 'RANDOM' = 'ASC',
    nextPagePid?: string,
    prevPagePid?: string,
    index: number = 0,
    categories: string[] = [],
    knowledge: string[] = [],
    randomSeed: string = 'default',
  ): Promise<{
    sequence: string[];
    questions: Question[];
    nextPid: string | null;
    prevPid: string | null;
    stat: any;
  }> {
    const pageSize = 10;

    const baseQueryBuilder = this.questionsRepository
      .createQueryBuilder('question')
      .select(['question.pid'])
      .where('question.course = :course', { course });

    if (subject !== -1) {
      baseQueryBuilder.andWhere('question.subject = :subject', { subject });
    }

    const disabledTypes = disabledOjQuestionTypes();
    if (disabledTypes.length) {
      if (typeof type === 'number' && type !== -1 && disabledTypes.includes(type)) {
        return {
          sequence: [],
          questions: [],
          nextPid: null,
          prevPid: null,
          stat: {
            course,
            subject,
            type,
            order,
            sort_column: sortColumn,
            total_questions: 0,
          },
        };
      }
      baseQueryBuilder.andWhere('question.type NOT IN (:...disabledTypes)', {
        disabledTypes,
      });
    }

    if (Array.isArray(type)) {
      baseQueryBuilder.andWhere('question.type IN (:...types)', { types: type });
    } else if (type !== -1) {
      baseQueryBuilder.andWhere('question.type = :type', { type });
    }

    sortColumn =
      sortColumn !== 'pid' && sortColumn !== 'crawl_count' ? 'pid' : sortColumn;

    baseQueryBuilder.andWhere('question.status = true');
    if (categories.length)
      baseQueryBuilder.andWhere('question.category IN (:...categories)', {
        categories,
      });
    if (knowledge.length)
      baseQueryBuilder.andWhere('question.knowledge_label IN (:...knowledge)', {
        knowledge,
      });
    if (order === 'RANDOM') {
      // A seeded hash is stable across pages; RANDOM() would reshuffle every request.
      baseQueryBuilder
        .addSelect('MD5(question.pid || :randomSeed)', 'random_order')
        .setParameter('randomSeed', randomSeed)
        .orderBy('random_order', 'ASC')
        .addOrderBy('question.pid', 'ASC');
    } else {
      baseQueryBuilder
        .orderBy(`question.${sortColumn}`, order)
        .addOrderBy('question.pid', order);
    }
    const sequence = await baseQueryBuilder
      .getMany()
      .then((results) => results.map((item) => item.pid));

    const totalQuestions = sequence.length;
    let startIndex = 0;

    if (nextPagePid) {
      const currentIndex = sequence.indexOf(nextPagePid);
      if (currentIndex === -1) {
        return {
          sequence,
          questions: [],
          nextPid: null,
          prevPid: null,
          stat: {
            course,
            subject,
            type,
            order,
            sort_column: sortColumn,
            total_questions: totalQuestions,
          },
        };
      }
      startIndex = currentIndex + 1;
    } else if (prevPagePid) {
      const currentIndex = sequence.indexOf(prevPagePid);
      if (currentIndex === -1) {
        return {
          sequence,
          questions: [],
          nextPid: null,
          prevPid: null,
          stat: {
            course,
            subject,
            type,
            order,
            sort_column: sortColumn,
            total_questions: totalQuestions,
          },
        };
      }
      startIndex = currentIndex - pageSize;
      if (startIndex < 0) startIndex = 0;
    } else if (index > 0) {
      startIndex = index;
    }

    if (startIndex < 0) startIndex = 0;
    if (startIndex > totalQuestions) startIndex = totalQuestions;

    const pagePids = sequence.slice(startIndex, startIndex + pageSize);

    const questions = await this.questionsRepository.find({
      where: { pid: In(pagePids) },
    });

    const pidOrderMap = new Map(pagePids.map((pid, idx) => [pid, idx]));
    questions.sort((a, b) => {
      const indexA = pidOrderMap.get(a.pid) ?? 0;
      const indexB = pidOrderMap.get(b.pid) ?? 0;
      return indexA - indexB;
    });

    const lastPid = pagePids[pagePids.length - 1] || null;
    const firstPid = pagePids[0] || null;

    const nextPidValue =
      startIndex + pageSize < totalQuestions ? lastPid : null;
    const prevPidValue = startIndex > 0 ? firstPid : null;

    const questionsWithIndex = questions.map((question, i) => ({
      index: startIndex + i + 1,
      ...question,
    }));

    return {
      sequence,
      questions: questionsWithIndex,
      nextPid: nextPidValue,
      prevPid: prevPidValue,
      stat: {
        course,
        subject,
        type,
        order,
        sort_column: sortColumn,
        total_questions: totalQuestions,
      },
    };
  }

  // Share cold loads across concurrent requests. Local writes invalidate immediately;
  // periodically refresh for imports and updates from other instances.
  private searchIndex?: {
    key: string;
    expires: number;
    documents: Promise<SearchDocument[]>;
  };

  private async getSearchIndex() {
    const disabledTypes = disabledOjQuestionTypes();
    const key = disabledTypes.join(',');
    if (
      !this.searchIndex ||
      this.searchIndex.key !== key ||
      Date.now() >= this.searchIndex.expires
    ) {
      const qb = this.questionsRepository
        .createQueryBuilder('question')
        .select([
          'question.pid',
          'question.content',
          'question.options',
          'question.sub_options',
          'question.course',
          'question.subject',
          'question.type',
        ])
        .where('question.status = true');
      if (disabledTypes.length) {
        qb.andWhere('question.type NOT IN (:...disabledTypes)', {
          disabledTypes,
        });
      }
      const documents = qb
        .orderBy('question.pid', 'ASC')
        .addOrderBy('question.unique_code', 'ASC')
        .getMany()
        .then((rows) => rows.map(indexQuestion));
      this.searchIndex = { key, expires: Date.now() + 60_000, documents };
      documents.catch(() => {
        if (this.searchIndex?.documents === documents)
          this.searchIndex = undefined;
      });
    }
    return this.searchIndex.documents;
  }

  async searchQuestions(
    keyword: string,
    courses: number[] = [],
    subject: number = -1,
    types: number[] = [],
    page: number = 1,
    pageSize: number = 10,
  ) {
    return searchBank(
      await this.getSearchIndex(),
      keyword,
      courses,
      subject,
      types,
      page,
      pageSize,
    );
  }
}
