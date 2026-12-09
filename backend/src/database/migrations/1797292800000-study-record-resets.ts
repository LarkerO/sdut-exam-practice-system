import { MigrationInterface, QueryRunner } from 'typeorm';

export class StudyRecordResets1797292800000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      'CREATE TABLE study_record_resets ("user" varchar(36) NOT NULL, kind varchar(16) NOT NULL, revision uuid NOT NULL, cleared_at bigint NOT NULL, PRIMARY KEY ("user", kind))',
    );
  }
  async down(runner: QueryRunner): Promise<void> {
    const [row] = await runner.query(
      'SELECT count(*)::int AS count FROM study_record_resets',
    );
    if (row.count) throw new Error('记录清理版本仍被客户端使用，不能直接回滚');
    await runner.query('DROP TABLE study_record_resets');
  }
}
