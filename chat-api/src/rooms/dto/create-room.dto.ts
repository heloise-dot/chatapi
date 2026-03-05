import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoomType } from '../room.entity';

export class CreateRoomDto {
  @ApiProperty({ example: 'General' }) @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: RoomType, default: RoomType.PUBLIC })
  @IsOptional() @IsEnum(RoomType) type?: RoomType;
}
