import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './message.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { UsersService } from '../users/users.service';
import { RoomsService } from '../rooms/rooms.service';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message) private repo: Repository<Message>,
    private usersService: UsersService,
    private roomsService: RoomsService,
  ) {}

  async send(dto: SendMessageDto, senderId: number): Promise<Message> {
    const sender = await this.usersService.findOne(senderId);
    const room = await this.roomsService.findOne(dto.roomId);
    const isMember = room.members.some(m => m.id === senderId);
    if (!isMember) throw new ForbiddenException('You are not a member of this room');
    const msg = this.repo.create({ content: dto.content, type: dto.type, sender, room });
    return this.repo.save(msg);
  }

  async findByRoom(roomId: number, limit = 50, offset = 0): Promise<Message[]> {
    await this.roomsService.findOne(roomId); // validate room exists
    return this.repo.find({
      where: { room: { id: roomId } },
      relations: ['sender'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async deleteMessage(messageId: number, userId: number): Promise<void> {
    const msg = await this.repo.findOne({ where: { id: messageId }, relations: ['sender'] });
    if (!msg) throw new NotFoundException(`Message #${messageId} not found`);
    if (msg.sender.id !== userId) throw new ForbiddenException('Cannot delete another user\'s message');
    await this.repo.remove(msg);
  }
}
