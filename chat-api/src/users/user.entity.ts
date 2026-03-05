import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Room } from '../rooms/room.entity';

@Entity('users')
export class User {
  @ApiProperty() @PrimaryGeneratedColumn() id: number;
  @ApiProperty() @Column() name: string;
  @ApiProperty() @Column({ unique: true }) email: string;
  @Exclude() @Column() password: string;
  @ApiProperty() @Column({ nullable: true }) avatar: string;
  @ApiProperty() @Column({ default: false }) isOnline: boolean;
  @ApiProperty() @CreateDateColumn() createdAt: Date;
  @ManyToMany(() => Room, room => room.members) rooms: Room[];
}
