import { IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MessageType } from '../message.entity';

export class SendMessageDto {
  @ApiProperty() @IsString() content: string;
  @ApiProperty() @IsNumber() roomId: number;
  @ApiPropertyOptional({ enum: MessageType }) @IsOptional() @IsEnum(MessageType) type?: MessageType;
}
