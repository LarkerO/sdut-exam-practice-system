import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeparateFavorites1797552000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('LOCK TABLE star_questions IN SHARE ROW EXCLUSIVE MODE');
    // Preserve the ambiguous legacy collection in both folders. Future writes
    // use separate folders; neither removal can delete the other collection.
    await runner.query(`CREATE FUNCTION record_star_collection() RETURNS trigger AS $$
      DECLARE category_name text;
      BEGIN
        category_name := CASE WHEN NEW.folder = 'favorite' THEN 'favorite' ELSE 'wrong' END;
        INSERT INTO personal_information_collections ("user", category, collection_count, last_collected_at)
          VALUES (NEW."user"::text, category_name, 1, clock_timestamp())
        ON CONFLICT ("user", category) DO UPDATE SET
          collection_count = personal_information_collections.collection_count + 1,
          last_collected_at = EXCLUDED.last_collected_at;
        RETURN NEW;
      END; $$ LANGUAGE plpgsql`);
    await runner.query('DROP TRIGGER privacy_wrong_insert ON star_questions');
    await runner.query('DROP TRIGGER privacy_wrong_update ON star_questions');
    // Copy before installing the new triggers: upgrading stored data is not
    // a new collection and must not invent a count or collection timestamp.
    await runner.query(`INSERT INTO star_questions (uuid, "user", pid, course, subject, type, stared_time, folder)
      SELECT gen_random_uuid(), legacy."user", legacy.pid, legacy.course, legacy.subject, legacy.type, legacy.stared_time, 'favorite'
      FROM (SELECT DISTINCT ON ("user", pid) * FROM star_questions WHERE folder='wrong' ORDER BY "user", pid, stared_time) legacy
      WHERE NOT EXISTS (SELECT 1 FROM star_questions f WHERE f."user"=legacy."user" AND f.pid=legacy.pid AND f.folder='favorite')`);
    await runner.query(
      `INSERT INTO personal_information_collections ("user", category, has_legacy)
       SELECT DISTINCT "user"::text, 'favorite', true FROM star_questions WHERE folder='favorite'
       ON CONFLICT ("user", category) DO UPDATE SET has_legacy=true`,
    );
    await runner.query(`CREATE TRIGGER privacy_wrong_insert AFTER INSERT ON star_questions
      FOR EACH ROW EXECUTE FUNCTION record_star_collection()`);
    await runner.query(`CREATE TRIGGER privacy_wrong_update AFTER UPDATE OF pid, folder ON star_questions
      FOR EACH ROW WHEN (OLD.pid IS DISTINCT FROM NEW.pid OR OLD.folder IS DISTINCT FROM NEW.folder)
      EXECUTE FUNCTION record_star_collection()`);
  }
  async down(): Promise<void> {
    throw new Error('独立收藏包含用户数据，请保留数据并使用向前迁移');
  }
}
