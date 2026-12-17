import { MigrationInterface, QueryRunner } from 'typeorm';

export class OjAdmin1798416000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`
      CREATE TABLE IF NOT EXISTS oj_workers (
        worker_id text PRIMARY KEY,
        language text NOT NULL CHECK (language IN ('mysql', 'python')),
        last_seen_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS oj_workers_seen
        ON oj_workers(language, last_seen_at DESC);

      CREATE TABLE IF NOT EXISTS oj_runtime_settings (
        key text PRIMARY KEY,
        value jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now(),
        updated_by uuid
      );
      INSERT INTO oj_runtime_settings(key, value)
      VALUES ('submissions_paused', 'false'::jsonb)
      ON CONFLICT (key) DO NOTHING;

      CREATE TABLE IF NOT EXISTS oj_admin_audit_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id uuid NOT NULL,
        action text NOT NULL,
        target text,
        detail jsonb,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS oj_admin_audit_created
        ON oj_admin_audit_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS oj_seed_history (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);
  }

  async down(runner: QueryRunner) {
    await runner.query(`
      DROP TABLE IF EXISTS oj_seed_history;
      DROP TABLE IF EXISTS oj_admin_audit_logs;
      DROP TABLE IF EXISTS oj_runtime_settings;
      DROP TABLE IF EXISTS oj_workers;
    `);
  }
}
