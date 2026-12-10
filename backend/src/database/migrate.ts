import source from './data-source';
import { migrateDatabase } from './migration-runner';

export async function runMigrations() {
  const applied = await migrateDatabase(source);
  console.log(`数据库迁移完成：应用 ${applied.length} 项待执行迁移。`);
}

if (require.main === module)
  void runMigrations().catch(() => {
    // Do not dump SQL parameters, database credentials or user data.
    console.error(
      '数据库迁移失败：未提交的迁移已回滚，请检查连接、锁等待和数据库结构。',
    );
    process.exitCode = 1;
  });
