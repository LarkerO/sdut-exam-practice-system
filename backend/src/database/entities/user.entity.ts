import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  uuid: string; // 生成的 UUID 主键

  @Column('text', { nullable: true })
  auth_issuer: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  auth_subject: string | null;

  @Column({ type: 'varchar', length: 320, nullable: true })
  account_label: string | null;

  @Column({ type: 'varchar', length: 255 })
  nick: string; // 用户昵称

  @Column({ type: 'varchar', length: 100, nullable: true })
  school: string | null; // 学校

  @Column({ type: 'varchar', length: 100, nullable: true })
  profession: string | null; // 专业

  @Column({ type: 'int', default: -1 })
  profession_main_subject: number; // 主要专业科目编号

  @Column({ type: 'int', default: 0 })
  permission: number; // 权限

  @Column({ type: 'timestamp' })
  last_login: Date; // 上次登录

  @Column({ type: 'timestamp' })
  reg_date: Date; // 注册时间
}
