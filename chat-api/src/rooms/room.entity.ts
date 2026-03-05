import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../users/user.entity';
import { Message } from '../messages/message.entity';

export enum RoomType {
  PUBLIC = 'public',
  PRIVATE = 'private',
  DIRECT = 'direct',
}

@Entity('rooms')
export class Room {
  @ApiProperty() @PrimaryGeneratedColumn() id: number;
  @ApiProperty() @Column() name: string;
  @ApiProperty() @Column({ nullable: true }) description: string;
  @ApiProperty({ enum: RoomType }) @Column({ type: 'enum', enum: RoomType, default: RoomType.PUBLIC }) type: RoomType;
  @ApiProperty() @CreateDateColumn() createdAt: Date;

  @ManyToMany(() => User, user => user.rooms, { eager: true })
  @JoinTable()
  members: User[];

  @OneToMany(() => Message, msg => msg.room)
  messages: Message[];
}
