import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { culturalSubjects } from '../common/question-subjects';
import { OJ_QUESTION_TYPES } from '../common/oj-languages';
import type { ExportConfig, ExportAvailability } from './export.types';
import { Question } from '../database/entities/question.entity';
import { RequestInfo } from '../database/entities/request_info.entity';
@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
    @InjectRepository(RequestInfo)
    private requestInfoRepository: Repository<RequestInfo>,
  ) {}

  /**
   * 从数据库获取随机题目
   * @param count 要获取的题目数量
   * @param courseType 课程类型(1:通识课, 2:专业课)
   * @param subjectType 指定课程下的科目编号
   * @param includeImage 是否包含带图片的题目
   * @param questionType 题目类型(0:单选, 1:多选, 2:判断题, 8:阅读题, -1:全部)
   * @returns 问题实体数组
   */
  async getRandomQuestions(
    count: number,
    courseType: number,
    subjectType: number,
    includeImage: boolean = true,
    questionType: number = -1,
  ): Promise<Question[]> {
    if (
      !Number.isInteger(count) ||
      count < 1 ||
      ![1, 2].includes(courseType) ||
      !Number.isInteger(subjectType) ||
      subjectType <= 0 ||
      ![-1, 0, 1, 2, 3, 4, 8].includes(questionType)
    )
      throw new BadRequestException('导出筛选条件不合法');
    const query = this.questionRepository
      .createQueryBuilder('question')
      .where('question.status = :status', { status: true })
      .andWhere('question.course = :course', { course: courseType })
      .andWhere('question.subject = :subject', { subject: subjectType })
      .andWhere('question.type NOT IN (:...ojTypes)', {
        ojTypes: [...OJ_QUESTION_TYPES],
      });

    // 根据题目类型筛选
    if (questionType >= 0) {
      query.andWhere('question.type = :type', { type: questionType });
    }

    // 处理是否包含带图片的题目
    if (!includeImage) {
      query.andWhere('NOT ' + this.imageExpression);
    }

    const available = await query.getCount();
    if (!available) throw new BadRequestException('当前条件下没有可导出的题目');
    if (count > available)
      throw new BadRequestException('题目数量超过当前筛选范围，请刷新后重试');
    return query.orderBy('RANDOM()').limit(count).getMany();
  }

  /**
   * 获取可用的课程和科目列表
   * @returns 课程和科目信息
   */
  private readonly imageExpression =
    "(COALESCE(question.content, '') ILIKE '%<img%' OR COALESCE(CAST(question.options AS text), '') ILIKE '%<img%' OR COALESCE(CAST(question.sub_options AS text), '') ILIKE '%<img%')";

  async getCoursesAndSubjects(): Promise<ExportConfig> {
    const [rows, names] = await Promise.all([
      this.questionRepository
        .createQueryBuilder('question')
        .select('question.course', 'courseId')
        .addSelect('question.subject', 'subjectId')
        .addSelect('question.type', 'type')
        .addSelect(this.imageExpression, 'hasImage')
        .addSelect('COUNT(*)', 'count')
        .where('question.status = true')
        .andWhere('question.course IN (1, 2)')
        .andWhere('question.subject > 0')
        .andWhere('question.type NOT IN (:...ojTypes)', {
          ojTypes: [...OJ_QUESTION_TYPES],
        })
        .groupBy('question.course')
        .addGroupBy('question.subject')
        .addGroupBy('question.type')
        .addGroupBy(this.imageExpression)
        .getRawMany<{
          courseId: number;
          subjectId: number;
          type: number;
          hasImage: boolean;
          count: string;
        }>(),
      this.requestInfoRepository.find({
        select: ['course', 'subject', 'profession_name'],
      }),
    ]);
    const availability: ExportAvailability[] = rows.map((row) => ({
      ...row,
      count: Number(row.count),
    }));
    const order = new Map(
      culturalSubjects.map(({ subject }, index) => [subject, index]),
    );
    const subjects = [
      ...new Map(
        availability.map((row) => {
          const name =
            row.courseId === 1
              ? culturalSubjects.find(
                  (subject) => subject.subject === row.subjectId,
                )?.name
              : names.find(
                  (subject) =>
                    subject.course === row.courseId &&
                    subject.subject === row.subjectId,
                )?.profession_name;
          return [
            row.courseId + ':' + row.subjectId,
            {
              courseId: row.courseId,
              id: row.subjectId,
              name: name || '科目 ' + row.subjectId,
            },
          ];
        }),
      ).values(),
    ].sort((a, b) => {
      if (a.courseId !== b.courseId) return a.courseId - b.courseId;
      if (a.courseId === 1) {
        const rank = (id: number) => order.get(id) ?? order.size;
        return rank(a.id) - rank(b.id) || a.id - b.id;
      }
      return a.id - b.id;
    });
    const courses = [
      { id: 1, name: '通识课' },
      { id: 2, name: '专业课' },
    ].filter((course) =>
      availability.some((row) => row.courseId === course.id),
    );
    return { courses, subjects, availability };
  }
}
