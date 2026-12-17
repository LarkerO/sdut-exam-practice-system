import { MigrationInterface, QueryRunner } from 'typeorm';
import { ojPythonBank } from '../seeds/oj-python-bank';
import { revertOjBank, upsertOjBank } from '../seeds/oj-bank.helper';

export class SeedOjPython1798502400000 implements MigrationInterface {
  name = 'SeedOjPython1798502400000';

  async up(runner: QueryRunner): Promise<void> {
    // Revision 2 includes expanded beginner-friendly test cases for all 23 Python problems.
    await upsertOjBank(runner, ojPythonBank, 2, 1798502400000);
  }

  async down(runner: QueryRunner): Promise<void> {
    await revertOjBank(runner, ojPythonBank, 2);
  }
}
