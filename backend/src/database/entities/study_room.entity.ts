import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('study_rooms')
export class StudyRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 40 })
  name: string;

  @Column({ type: 'varchar', length: 64, default: '' })
  subject_label: string;

  @Column({ type: 'varchar', length: 36 })
  creator: string;

  @Column({ type: 'bigint' })
  created_at: number;

  @Column({ type: 'bigint' })
  last_active_at: number;
}
