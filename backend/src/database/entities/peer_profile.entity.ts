import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('peer_profiles')
export class PeerProfile {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  user: string;

  @Column({ type: 'varchar', length: 32, default: '' })
  avatar: string;

  @Column({ type: 'varchar', length: 60, default: '' })
  status_text: string;

  @Column({ type: 'boolean', default: true })
  visible: boolean;

  @Column({ type: 'bigint' })
  updated_at: number;
}
