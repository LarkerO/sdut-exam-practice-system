import { MigrationInterface, QueryRunner } from 'typeorm';

export class PeerMessaging1798243200000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE peer_profiles (
      "user" varchar(36) PRIMARY KEY,
      avatar varchar(32) NOT NULL DEFAULT '',
      status_text varchar(60) NOT NULL DEFAULT '',
      visible boolean NOT NULL DEFAULT true,
      updated_at bigint NOT NULL
    )`);
    await runner.query(`CREATE TABLE peer_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      sender varchar(36) NOT NULL,
      recipient varchar(36) NOT NULL,
      kind varchar(16) NOT NULL DEFAULT 'text',
      content text NOT NULL,
      sticker varchar(32),
      created_at bigint NOT NULL,
      read_at bigint
    )`);
    await runner.query(
      `CREATE INDEX idx_peer_messages_pair_time ON peer_messages (LEAST(sender, recipient), GREATEST(sender, recipient), created_at DESC)`,
    );
    await runner.query(
      `CREATE INDEX idx_peer_messages_recipient_unread ON peer_messages (recipient, sender, created_at DESC) WHERE read_at IS NULL`,
    );
    await runner.query(
      `CREATE INDEX idx_peer_messages_sender_time ON peer_messages (sender, created_at DESC)`,
    );
    await runner.query(
      `CREATE INDEX idx_peer_messages_recipient_time ON peer_messages (recipient, created_at DESC)`,
    );
    await runner.query(`CREATE TRIGGER privacy_peer_profile_insert AFTER INSERT ON peer_profiles
      FOR EACH ROW EXECUTE FUNCTION record_personal_information('peer_profile', 'user')`);
    await runner.query(`CREATE TRIGGER privacy_peer_profile_update AFTER UPDATE OF avatar, status_text, visible ON peer_profiles
      FOR EACH ROW WHEN (OLD.avatar IS DISTINCT FROM NEW.avatar OR OLD.status_text IS DISTINCT FROM NEW.status_text OR OLD.visible IS DISTINCT FROM NEW.visible)
      EXECUTE FUNCTION record_personal_information('peer_profile', 'user')`);
    await runner.query(`CREATE TRIGGER privacy_peer_messages_insert AFTER INSERT ON peer_messages
      FOR EACH ROW EXECUTE FUNCTION record_personal_information('peer_messages', 'sender')`);
  }

  async down(runner: QueryRunner): Promise<void> {
    const [row]: { populated: boolean }[] = await runner.query(
      'SELECT EXISTS(SELECT 1 FROM peer_messages) AS populated',
    );
    if (row.populated) throw new Error('同学消息记录非空，请备份后再回滚');
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_peer_messages_insert ON peer_messages',
    );
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_peer_profile_update ON peer_profiles',
    );
    await runner.query(
      'DROP TRIGGER IF EXISTS privacy_peer_profile_insert ON peer_profiles',
    );
    await runner.query('DROP TABLE peer_messages');
    await runner.query('DROP TABLE peer_profiles');
  }
}
