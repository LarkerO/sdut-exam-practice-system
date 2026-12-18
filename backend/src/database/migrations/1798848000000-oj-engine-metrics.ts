import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OjEngineMetrics1798848000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`ALTER TABLE oj_workers
      ADD COLUMN engine_metrics jsonb,
      ADD COLUMN engine_reported_at timestamptz`);
  }

  async down(runner: QueryRunner) {
    await runner.query(`ALTER TABLE oj_workers
      DROP COLUMN engine_metrics,
      DROP COLUMN engine_reported_at`);
  }
}
