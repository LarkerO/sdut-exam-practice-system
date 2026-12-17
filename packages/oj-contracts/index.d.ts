export type Language = 'mysql' | 'python';
export type Verdict = 'AC' | 'WA' | 'PE' | 'CE' | 'RE' | 'TLE' | 'MLE' | 'OLE';
export type Status =
  | 'pending'
  | 'running'
  | 'finished'
  | 'failed'
  | 'cancelled';
export interface SqlTable {
  columns: string[];
  rows: (string | null)[][];
}
export type SqlOrder =
  | { mode: 'unordered' }
  | { mode: 'strict' }
  | { mode: 'grouped'; keys: string[] };
export interface Limits {
  codeBytes: number;
  timeMs: number;
  memoryMb: number;
}
export type ProblemConfig = Limits &
  (
    | { language: 'python'; kind: 'standard_io' }
    | {
        language: 'mysql';
        kind: 'query' | 'modify';
        schema: string;
        table: string;
        permissions: string[];
        ignoreResultSetOrder: boolean;
        order: SqlOrder;
        resultTableDefinition: string;
      }
  );
export interface Example {
  index: number;
  input: string;
  expected: string | SqlTable;
}
export interface PublicProblem {
  questionCode: string;
  revision: number;
  config: ProblemConfig;
  maxScore: number;
  examples: Example[];
}
export interface SubmissionInput {
  requestId: string;
  questionCode: string;
  mode: 'run' | 'submit';
  sourceCode: string;
  /** Optional mock exam session UUID for exam-scoped batching and best-score aggregation. */
  examSessionId?: string;
}
export interface CaseResult {
  index: number;
  verdict: Verdict;
  timeMs: number;
  memoryKb?: number;
  /** Returned only for run mode public examples, truncated to safe limits. */
  actual?: string | SqlTable;
  truncated?: boolean;
  /** Returned only for run mode, sanitized diagnostic or policy reason. */
  message?: string;
}
export interface Submission {
  submissionId: string;
  questionCode: string;
  revision: number;
  mode: SubmissionInput['mode'];
  status: Status;
  verdict: Verdict | 'SE' | null;
  score: number | null;
  maxScore: number;
  createdAt: string;
  finishedAt: string | null;
  results: CaseResult[] | null;
}
export interface SubmissionDetail extends Submission {
  sourceCode: string;
}
export interface LanguageStatus {
  enabled: boolean;
  online: boolean;
  workers: number;
}
export interface OjStatus {
  enabled: boolean;
  languages: Record<Language, LanguageStatus>;
}
export interface OjSummary {
  total: number;
  latestAt: string | null;
}
export interface OjClearResult {
  deleted: number;
  skippedActive: number;
}
export interface ExamBatchItem {
  requestId: string;
  questionCode: string;
  sourceCode: string;
}
export interface ExamBatchSubmitInput {
  items: ExamBatchItem[];
}
export interface ExamQuestionSummary {
  questionCode: string;
  attempts: number;
  bestScore: number;
  maxScore: number;
  passed: boolean;
  pending: number;
  failedSystem: number;
  latestSubmissionId: string | null;
  latestStatus: Status | null;
  latestVerdict: Verdict | 'SE' | null;
  bestSubmissionId: string | null;
}
export interface ExamSessionSummary {
  sessionId: string;
  questions: ExamQuestionSummary[];
  totalScore: number;
  maxScore: number;
  pendingCount: number;
  failedSystemCount: number;
}
