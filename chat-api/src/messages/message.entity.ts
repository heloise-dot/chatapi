import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../users/user.entity';
import { Room } from '../rooms/room.entity';

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  SYSTEM = 'system',
}

@Entity('messages')
export class Message {
  @ApiProperty() @PrimaryGeneratedColumn() id: number;
  @ApiProperty() @Column('text') content: string;
  @ApiProperty({ enum: MessageType }) @Column({ type: 'enum', enum: MessageType, default: MessageType.TEXT }) type: MessageType;
  @ApiProperty() @Column({ default: false }) edited: boolean;
  @ApiProperty() @CreateDateColumn() createdAt: Date;

  @ManyToOne(() => User, { eager: true, nullable: false })
  sender: User;

  @ManyToOne(() => Room, room => room.messages, { nullable: false, onDelete: 'CASCADE' })
  room: Room;
}
