import { Controller, Get, Delete, Param, Query, ParseIntPipe, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('messages')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly svc: MessagesService) {}

  @Get('room/:roomId')
  @ApiOperation({ summary: 'Get message history for a room (paginated)' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  getHistory(
    @Param('roomId', ParseIntPipe) roomId: number,
    @Query('limit') limit = 50,
    @Query('offset') offset = 0,
  ) {
    return this.svc.findByRoom(roomId, +limit, +offset);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete your own message' })
  delete(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.svc.deleteMessage(id, user.id);
  }
}
