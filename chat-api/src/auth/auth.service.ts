import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  async register(dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    return { user, ...this.token(user.id, user.email) };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password)))
      throw new UnauthorizedException('Invalid credentials');
    return { user, ...this.token(user.id, user.email) };
  }

  private token(userId: number, email: string) {
    return {
      access_token: this.jwtService.sign({ sub: userId, email }),
      expires_in: process.env.JWT_EXPIRES_IN || '7d',
    };
  }
}
