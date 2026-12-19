import { MigrationInterface, QueryRunner } from 'typeorm';

export class StudySessions1799020800000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`CREATE TABLE study_sessions (
      "user" varchar(36) NOT NULL,
      kind varchar(16) NOT NULL,
      id varchar(128) NOT NULL,
      version uuid NOT NULL,
      payload jsonb NOT NULL,
      PRIMARY KEY ("user", kind, id)
    )`);
    for (const kind of ['attempts', 'reading']) {
      await runner.query(`CREATE TRIGGER privacy_sessions_${kind} AFTER INSERT OR UPDATE ON study_sessions
        FOR EACH ROW WHEN (NEW.kind = '${kind}')
        EXECUTE FUNCTION record_personal_information('sessions_${kind}', 'user')`);
    }
  }
  async down(runner: QueryRunner) {
    const [row] = await runner.query('SELECT 1 FROM study_sessions LIMIT 1');
    if (row) throw new Error('请先备份并迁移云端学习记录');
    await runner.query('DROP TABLE study_sessions');
  }
}
