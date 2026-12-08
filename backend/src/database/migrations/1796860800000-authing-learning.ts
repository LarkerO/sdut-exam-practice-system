import { MigrationInterface, QueryRunner } from 'typeorm';
export class AuthingLearning1796860800000 implements MigrationInterface {
  name = 'AuthingLearning1796860800000';
  async up(queryRunner: QueryRunner): Promise<void> {
    // Additive transition: legacy records remain stored but are not read by the new identity model.
    await queryRunner.query(
      'ALTER TABLE users ADD COLUMN auth_issuer text, ADD COLUMN auth_subject varchar(255), ALTER COLUMN identifier DROP NOT NULL, ALTER COLUMN password DROP NOT NULL',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX users_oidc_identity ON users (auth_issuer, auth_subject) WHERE auth_subject IS NOT NULL',
    );
    await queryRunner.query(
      'CREATE INDEX done_questions_user_pid ON done_questions ("user", pid)',
    );
    await queryRunner.query(
      'CREATE INDEX star_questions_user_pid_folder ON star_questions ("user", pid, folder)',
    );
    await queryRunner.query(
      'CREATE TABLE practice_attempts (uuid uuid PRIMARY KEY DEFAULT gen_random_uuid(), "user" uuid NOT NULL, event_id uuid NOT NULL, pid varchar(255) NOT NULL, correct boolean NOT NULL, self_assessed boolean NOT NULL DEFAULT false, answered_at bigint NOT NULL, CONSTRAINT practice_attempts_event UNIQUE ("user", event_id))',
    );
    await queryRunner.query(
      'CREATE INDEX practice_attempts_user_time ON practice_attempts ("user", answered_at)',
    );
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    // Prevent a rollback from silently discarding new identities or practice history.
    const [counts] = await queryRunner.query(
      'SELECT (SELECT count(*) FROM practice_attempts) AS attempts, (SELECT count(*) FROM users WHERE auth_subject IS NOT NULL) AS accounts',
    );
    if (Number(counts.attempts) || Number(counts.accounts))
      throw new Error(
        'Export Authing accounts and practice records before reverting this migration',
      );
    await queryRunner.query('DROP TABLE practice_attempts');
    await queryRunner.query('DROP INDEX done_questions_user_pid');
    await queryRunner.query('DROP INDEX star_questions_user_pid_folder');
    await queryRunner.query('DROP INDEX users_oidc_identity');
    await queryRunner.query(
      'ALTER TABLE users DROP COLUMN auth_issuer, DROP COLUMN auth_subject',
    );
  }
}
