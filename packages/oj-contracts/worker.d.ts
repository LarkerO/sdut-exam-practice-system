import type {
  CaseResult,
  Example,
  Language,
  PythonMetrics,
  ProblemConfig,
  SubmissionInput,
} from './index';
export interface EngineReport {
  workerId: string;
  metrics: PythonMetrics;
}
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
