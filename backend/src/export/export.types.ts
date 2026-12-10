import type { Question } from '../database/entities/question.entity';

export interface ExportAvailability {
  courseId: number;
  subjectId: number;
  type: number;
  hasImage: boolean;
  count: number;
}
export interface ExportConfig {
  courses: { id: number; name: string }[];
  subjects: { courseId: number; id: number; name: string }[];
  availability: ExportAvailability[];
}
export interface ExportDocumentJob {
  questions: Question[];
  includeAnswers: boolean;
  includeExplanations: boolean;
}
export interface ExportOption {
  id: number | string;
  xx?: string;
  txt?: string;
  tg?: string;
  list?: ExportOption[];
}
