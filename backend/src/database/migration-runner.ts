import { DataSource, MigrationExecutor } from 'typeorm';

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
    return await executor.executePendingMigrations();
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
