import { MigrationInterface, QueryRunner } from 'typeorm';

export class MemoryMode1797379200000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE memory_attempts (
      "user" varchar(36) NOT NULL, event_id uuid NOT NULL,
      data jsonb NOT NULL, PRIMARY KEY ("user", event_id))`);
    await runner.query(`CREATE TABLE memory_states (
      "user" varchar(36) NOT NULL, pid varchar(255) NOT NULL,
      data jsonb NOT NULL, PRIMARY KEY ("user", pid))`);
  }
  async down(runner: QueryRunner): Promise<void> {
    const [row] = await runner.query(
      'SELECT EXISTS(SELECT 1 FROM memory_attempts) AS populated',
    );
    if (row.populated) throw new Error('记忆记录非空，请备份后再回滚');
    await runner.query('DROP TABLE memory_states');
    await runner.query('DROP TABLE memory_attempts');
  }
}
