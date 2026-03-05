import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register') @ApiOperation({ summary: 'Register & get JWT' })
  register(@Body() dto: CreateUserDto) { return this.authService.register(dto); }

  @Post('login') @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Login & get JWT' })
  login(@Body() dto: LoginDto) { return this.authService.login(dto); }

  @Get('me') @UseGuards(JwtAuthGuard) @ApiBearerAuth('JWT-auth') @ApiOperation({ summary: 'Current user' })
  me(@CurrentUser() user: User) { return user; }
}
