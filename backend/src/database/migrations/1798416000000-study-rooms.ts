import { MigrationInterface, QueryRunner } from 'typeorm';

export class StudyRooms1798416000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE peer_profiles (
      "user" varchar(36) PRIMARY KEY,
      avatar varchar(32) NOT NULL DEFAULT '',
      mood varchar(24) NOT NULL DEFAULT 'focus',
      visible boolean NOT NULL DEFAULT false,
      current_room_id varchar(36) NOT NULL DEFAULT 'hall',
      updated_at bigint NOT NULL
    )`);
    await runner.query(`CREATE TABLE study_rooms (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(40) NOT NULL,
      subject_label varchar(64) NOT NULL DEFAULT '',
      creator varchar(36) NOT NULL,
      created_at bigint NOT NULL,
      last_active_at bigint NOT NULL
    )`);
    await runner.query(
      `CREATE INDEX idx_study_rooms_last_active ON study_rooms (last_active_at DESC)`,
    );
    await runner.query(`CREATE TRIGGER privacy_peer_profile_insert AFTER INSERT ON peer_profiles
      FOR EACH ROW EXECUTE FUNCTION record_personal_information('peer_profile', 'user')`);
    await runner.query(`CREATE TRIGGER privacy_peer_profile_update AFTER UPDATE OF avatar, mood, visible, current_room_id ON peer_profiles
      FOR EACH ROW WHEN (OLD.avatar IS DISTINCT FROM NEW.avatar OR OLD.mood IS DISTINCT FROM NEW.mood OR OLD.visible IS DISTINCT FROM NEW.visible OR OLD.current_room_id IS DISTINCT FROM NEW.current_room_id)
      EXECUTE FUNCTION record_personal_information('peer_profile', 'user')`);
    await runner.query(`CREATE TRIGGER privacy_study_rooms_insert AFTER INSERT ON study_rooms
      FOR EACH ROW EXECUTE FUNCTION record_personal_information('study_rooms', 'creator')`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_study_rooms_insert ON study_rooms',
    );
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_peer_profile_update ON peer_profiles',
    );
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_peer_profile_insert ON peer_profiles',
    );
    await runner.query('DROP TABLE study_rooms');
    await runner.query('DROP TABLE peer_profiles');
  }
}
