import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource, MigrationExecutor, type QueryRunner } from 'typeorm';

async function applyOptionalOjSeeds(runner: QueryRunner): Promise<string[]> {
  const dir = process.env.OJ_SEED_DIR?.trim();
  if (!dir || !existsSync(dir)) return [];
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.sql') && !name.startsWith('.'))
    .sort((a, b) => a.localeCompare(b));
  if (!files.length) return [];
  const appliedRows: { filename: string }[] = await runner.query(
    'SELECT filename FROM oj_seed_history',
  );
  const done = new Set(appliedRows.map((r) => r.filename));
  const executed: string[] = [];
  for (const filename of files) {
    if (done.has(filename)) continue;
    const sql = readFileSync(join(dir, filename), 'utf8').replace(
      /^\uFEFF/,
      '',
    );
    const hasExplicitTx = /^\s*(?:--[^\n]*\n|\s)*BEGIN\s*;/i.test(sql);
    if (hasExplicitTx) {
      await runner.query(sql);
      await runner.query(
        'INSERT INTO oj_seed_history(filename) VALUES($1) ON CONFLICT DO NOTHING',
        [filename],
      );
    } else {
      await runner.startTransaction();
      try {
        await runner.query(sql);
        await runner.query(
          'INSERT INTO oj_seed_history(filename) VALUES($1) ON CONFLICT DO NOTHING',
          [filename],
        );
        await runner.commitTransaction();
      } catch (err) {
        if (runner.isTransactionActive) await runner.rollbackTransaction();
        throw err;
      }
    }
    executed.push(filename);
  }
  return executed;
}

/** Run only pending migrations, serializing deploys on one database connection. */
export async function migrateDatabase(source: DataSource) {
  const ownsConnection = !source.isInitialized;
  if (ownsConnection) await source.initialize();
  const runner = source.createQueryRunner();
  let locked = false;
  try {
    await runner.connect();
    await runner.query("SET lock_timeout = '30s'");
    await runner.query("SET statement_timeout = '5min'");
    await runner.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [
      'sdut:database-migrations',
    ]);
    locked = true;
    const executor = new MigrationExecutor(source, runner);
    executor.transaction = 'all';
    const applied = await executor.executePendingMigrations();
    const seeds = await applyOptionalOjSeeds(runner);
    if (seeds.length) {
      console.log(`OJ 增量题库脚本完成：新应用 ${seeds.length} 个文件（${seeds.join(', ')}）。`);
    }
    return applied;
  } finally {
    try {
      if (runner.isTransactionActive) await runner.rollbackTransaction();
      if (locked)
        await runner.query(
          'SELECT pg_advisory_unlock(hashtextextended($1, 0))',
          ['sdut:database-migrations'],
        );
      if (!runner.isReleased) {
        await runner.query('RESET lock_timeout');
        await runner.query('RESET statement_timeout');
      }
    } finally {
      try {
        await runner.release();
      } finally {
        if (ownsConnection) await source.destroy();
      }
    }
  }
}
