import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('practice_attempts')
@Index(['user', 'event_id'], { unique: true })
export class PracticeAttempt {
  @PrimaryGeneratedColumn('uuid') uuid: string;
  @Column('uuid') user: string;
  @Column('uuid') event_id: string;
  @Column('varchar', { length: 255 }) pid: string;
  @Column('boolean') correct: boolean;
  @Column('boolean', { default: false }) self_assessed: boolean;
  @Column('bigint') answered_at: number;
}
