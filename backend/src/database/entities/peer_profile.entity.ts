import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('peer_profiles')
export class PeerProfile {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  user: string;

  @Column({ type: 'varchar', length: 32, default: '' })
  avatar: string;

  @Column({ type: 'varchar', length: 24, default: 'focus' })
  mood: string;

  @Column({ type: 'boolean', default: false })
  visible: boolean;

  @Column({ type: 'varchar', length: 36, default: 'hall' })
  current_room_id: string;

  @Column({ type: 'bigint' })
  updated_at: number;
}
