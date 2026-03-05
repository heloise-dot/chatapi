import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from '../messages/messages.service';
import { RoomsService } from '../rooms/rooms.service';
import { UsersService } from '../users/users.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  // Map socketId -> userId
  private connectedUsers = new Map<string, number>();

  constructor(
    private jwtService: JwtService,
    private messagesService: MessagesService,
    private roomsService: RoomsService,
    private usersService: UsersService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) { client.disconnect(); return; }

      const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET || 'chat-secret' });
      const user = await this.usersService.findOne(payload.sub);

      this.connectedUsers.set(client.id, user.id);
      await this.usersService.setOnline(user.id, true);

      client.data.user = user;
      client.emit('connected', { message: `Welcome ${user.name}!`, userId: user.id });
      this.server.emit('user_online', { userId: user.id, name: user.name });

      console.log(`✅ ${user.name} connected (${client.id})`);
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      await this.usersService.setOnline(userId, false);
      this.connectedUsers.delete(client.id);
      this.server.emit('user_offline', { userId });
      console.log(`❌ User #${userId} disconnected`);
    }
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(@MessageBody() data: { roomId: number }, @ConnectedSocket() client: Socket) {
    const user = client.data.user;
    if (!user) return;

    const room = await this.roomsService.join(data.roomId, user.id);
    client.join(`room:${data.roomId}`);

    // Send last 30 messages as history
    const history = await this.messagesService.findByRoom(data.roomId, 30, 0);

    client.emit('room_history', { roomId: data.roomId, messages: history.reverse() });
    this.server.to(`room:${data.roomId}`).emit('user_joined', {
      roomId: data.roomId,
      user: { id: user.id, name: user.name },
    });

    const members = room.members.map(m => ({ id: m.id, name: m.name, isOnline: m.isOnline }));
    this.server.to(`room:${data.roomId}`).emit('room_members', { roomId: data.roomId, members });
  }

  @SubscribeMessage('leave_room')
  async handleLeaveRoom(@MessageBody() data: { roomId: number }, @ConnectedSocket() client: Socket) {
    const user = client.data.user;
    if (!user) return;

    await this.roomsService.leave(data.roomId, user.id);
    client.leave(`room:${data.roomId}`);
    this.server.to(`room:${data.roomId}`).emit('user_left', {
      roomId: data.roomId,
      user: { id: user.id, name: user.name },
    });
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() data: { roomId: number; content: string; type?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;
    if (!user) return;

    const message = await this.messagesService.send(
      { content: data.content, roomId: data.roomId, type: data.type as any },
      user.id,
    );

    this.server.to(`room:${data.roomId}`).emit('new_message', {
      id: message.id,
      content: message.content,
      type: message.type,
      roomId: data.roomId,
      sender: { id: user.id, name: user.name },
      createdAt: message.createdAt,
    });
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { roomId: number; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;
    if (!user) return;

    client.to(`room:${data.roomId}`).emit('user_typing', {
      roomId: data.roomId,
      user: { id: user.id, name: user.name },
      isTyping: data.isTyping,
    });
  }
}
