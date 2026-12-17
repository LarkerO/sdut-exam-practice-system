import type {
  CaseResult,
  Example,
  Language,
  ProblemConfig,
  SubmissionInput,
} from './index';
export interface Claim {
  workerId: string;
  language: Language;
  waitSeconds?: number;
}
export interface Lease {
  workerId: string;
  submissionId: string;
  leaseToken: string;
}
export interface JudgeTask extends Lease {
  leaseSeconds: number;
  mode: SubmissionInput['mode'];
  sourceCode: string;
  config: ProblemConfig;
  cases: Example[];
}
export interface Completion extends Lease {
  results: CaseResult[];
}
