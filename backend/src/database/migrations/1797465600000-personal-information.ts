import { MigrationInterface, QueryRunner } from 'typeorm';

// Collection means a successful database write, not a read or a retry ignored
// by ON CONFLICT. Keep metadata in the same transaction as the source record.
const sources = [
  ['users', 'account', 'uuid', 'last_login, auth_subject, account_label'],
  ['users', 'nickname', 'uuid', 'nick'],
  ['user_settings', 'settings', 'user', 'setting'],
  ['done_questions', 'progress', 'user', 'pid'],
  ['star_questions', 'wrong', 'user', 'pid'],
  ['practice_attempts', 'attempts', 'user', 'pid'],
  ['recitation_annotations', 'annotations', 'user', 'data'],
  ['memory_attempts', 'memory', 'user', 'data'],
  ['tokens', 'sessions', 'user', 'access_token, refresh_token'],
] as const;

export class PersonalInformation1797465600000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    // Fail and roll back rather than waiting indefinitely on a busy deployment.
    // Lock before baselining so a concurrent legacy write cannot escape capture.
    await runner.query(`SET LOCAL lock_timeout = '5s'`);
    await runner.query(
      `LOCK TABLE ${[...new Set(sources.map(([table]) => `"${table}"`))].join(', ')} IN SHARE ROW EXCLUSIVE MODE`,
    );
    await runner.query(`CREATE TABLE personal_information_collections (
      "user" varchar(36) NOT NULL, category varchar(32) NOT NULL,
      collection_count bigint NOT NULL DEFAULT 0 CHECK (collection_count >= 0),
      last_collected_at timestamptz, has_legacy boolean NOT NULL DEFAULT false,
      PRIMARY KEY ("user", category))`);
    await runner.query(`CREATE FUNCTION record_personal_information() RETURNS trigger AS $$
      DECLARE owner_id text;
      BEGIN
        IF TG_ARGV[0] = 'annotations' AND (to_jsonb(NEW)->'data'->>'deleted')::boolean IS TRUE THEN
          RETURN NEW;
        END IF;
        owner_id := to_jsonb(NEW)->>TG_ARGV[1];
        INSERT INTO personal_information_collections
          ("user", category, collection_count, last_collected_at)
          VALUES (owner_id, TG_ARGV[0], 1, clock_timestamp())
        ON CONFLICT ("user", category) DO UPDATE SET
          collection_count = personal_information_collections.collection_count + 1,
          last_collected_at = EXCLUDED.last_collected_at;
        RETURN NEW;
      END; $$ LANGUAGE plpgsql`);
    for (const [table, category, owner, columns] of sources) {
      // Baseline only records existence; old timestamps cannot prove collection.
      await runner.query(`INSERT INTO personal_information_collections ("user", category, has_legacy)
        SELECT DISTINCT "${owner}"::text, '${category}', true FROM "${table}"
        ON CONFLICT DO NOTHING`);
      const changed = columns
        .split(', ')
        .map((column) => `OLD."${column}" IS DISTINCT FROM NEW."${column}"`)
        .join(' OR ');
      await runner.query(`CREATE TRIGGER privacy_${category}_insert AFTER INSERT ON "${table}"
        FOR EACH ROW EXECUTE FUNCTION record_personal_information('${category}', '${owner}')`);
      await runner.query(`CREATE TRIGGER privacy_${category}_update AFTER UPDATE OF ${columns} ON "${table}"
        FOR EACH ROW WHEN (${changed})
        EXECUTE FUNCTION record_personal_information('${category}', '${owner}')`);
    }
    // Old schemas use varchar user references; a delete trigger also covers
    // admin deletion without adding a constraint to historical source tables.
    await runner.query(`CREATE FUNCTION delete_personal_information() RETURNS trigger AS $$
      BEGIN DELETE FROM personal_information_collections WHERE "user"=OLD.uuid::text;
      RETURN OLD; END; $$ LANGUAGE plpgsql`);
    await runner.query(`CREATE TRIGGER privacy_account_delete AFTER DELETE ON users
      FOR EACH ROW EXECUTE FUNCTION delete_personal_information()`);
  }
  async down(runner: QueryRunner): Promise<void> {
    const [row]: { populated: boolean }[] = await runner.query(
      'SELECT EXISTS(SELECT 1 FROM personal_information_collections WHERE collection_count > 0) AS populated',
    );
    if (row.populated) throw new Error('收集留痕非空，请备份后再回滚');
    for (const [table, category] of sources) {
      await runner.query(
        `DROP TRIGGER privacy_${category}_insert ON "${table}"`,
      );
      await runner.query(
        `DROP TRIGGER privacy_${category}_update ON "${table}"`,
      );
    }
    await runner.query('DROP TRIGGER privacy_account_delete ON users');
    await runner.query('DROP FUNCTION delete_personal_information()');
    await runner.query('DROP FUNCTION record_personal_information()');
    await runner.query('DROP TABLE personal_information_collections');
  }
}
