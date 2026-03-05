import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './room.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private repo: Repository<Room>,
    private usersService: UsersService,
  ) {}

  async create(dto: CreateRoomDto, creatorId: number): Promise<Room> {
    const creator = await this.usersService.findOne(creatorId);
    const room = this.repo.create({ ...dto, members: [creator] });
    return this.repo.save(room);
  }

  findAll(): Promise<Room[]> {
    return this.repo.find({ relations: ['members'] });
  }

  async findOne(id: number): Promise<Room> {
    const room = await this.repo.findOne({ where: { id }, relations: ['members'] });
    if (!room) throw new NotFoundException(`Room #${id} not found`);
    return room;
  }

  async join(roomId: number, userId: number): Promise<Room> {
    const room = await this.findOne(roomId);
    const user = await this.usersService.findOne(userId);
    const alreadyIn = room.members.some(m => m.id === userId);
    if (!alreadyIn) {
      room.members.push(user);
      await this.repo.save(room);
    }
    return room;
  }

  async leave(roomId: number, userId: number): Promise<void> {
    const room = await this.findOne(roomId);
    room.members = room.members.filter(m => m.id !== userId);
    await this.repo.save(room);
  }

  async remove(roomId: number, userId: number): Promise<void> {
    const room = await this.findOne(roomId);
    const isMember = room.members.some(m => m.id === userId);
    if (!isMember) throw new ForbiddenException('Not a member of this room');
    await this.repo.remove(room);
  }
}
