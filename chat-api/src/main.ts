import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.enableCors({ origin: '*' });
  app.setGlobalPrefix('api/v1');

  const config = new DocumentBuilder()
    .setTitle('Chat API')
    .setDescription(`
## Real-time Chat API with WebSockets

### REST endpoints handle: auth, room management, message history
### WebSocket (Socket.IO) handles: real-time messaging, presence, typing indicators

**WebSocket events (emit):**
- \`join_room\` – join a chat room
- \`leave_room\` – leave a chat room
- \`send_message\` – send a message to a room
- \`typing\` – broadcast typing status

**WebSocket events (listen):**
- \`new_message\` – receive a new message
- \`user_joined\` – someone joined the room
- \`user_left\` – someone left the room
- \`user_typing\` – someone is typing
- \`room_members\` – updated member list
    `)
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT-auth')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Chat API running   → http://localhost:${port}/api/v1`);
  console.log(`📚 Swagger docs       → http://localhost:${port}/api/docs`);
  console.log(`🔌 WebSocket (WS)     → ws://localhost:${port}`);
}
bootstrap();
