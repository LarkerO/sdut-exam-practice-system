import { MigrationInterface, QueryRunner } from 'typeorm';
import { ojMysqlBank } from '../seeds/oj-mysql-bank';
import { revertOjBank, upsertOjBank } from '../seeds/oj-bank.helper';

export class SeedOjMysql1798502401000 implements MigrationInterface {
  name = 'SeedOjMysql1798502401000';

  async up(runner: QueryRunner): Promise<void> {
    await upsertOjBank(runner, ojMysqlBank, 1, 1798502401000);
  }

  async down(runner: QueryRunner): Promise<void> {
    await revertOjBank(runner, ojMysqlBank, 1);
  }
}
