import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('peer_messages')
export class PeerMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sender: string;

  @Column({ type: 'varchar', length: 36 })
  recipient: string;

  @Column({ type: 'varchar', length: 16, default: 'text' })
  kind: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  sticker: string | null;

  @Column({ type: 'bigint' })
  created_at: number;

  @Column({ type: 'bigint', nullable: true })
  read_at: number | null;
}
