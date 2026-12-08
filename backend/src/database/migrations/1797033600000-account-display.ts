import { MigrationInterface, QueryRunner } from 'typeorm';

export class AccountDisplay1797033600000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      'ALTER TABLE users ADD COLUMN account_label varchar(320)',
    );
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE users DROP COLUMN account_label');
  }
}
