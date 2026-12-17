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
}
export interface CaseResult {
  index: number;
  verdict: Verdict;
  timeMs: number;
  memoryKb?: number;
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
