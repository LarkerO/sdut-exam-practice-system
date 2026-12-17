import type { ProblemConfig, SqlTable } from '@sdut/oj-contracts';

export interface OjSeedCase {
  index: number;
  isPublic: boolean;
  input: string;
  expected: string | SqlTable;
}

export interface OjSeedProblem {
  pid: string;
  content: string;
  type: number;
  category: string;
  score: number;
  config: ProblemConfig;
  cases: OjSeedCase[];
}
