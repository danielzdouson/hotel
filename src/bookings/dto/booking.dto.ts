import { IsInt, IsDateString, IsNumber, IsPositive, IsOptional, IsString, Min, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { BookingStatus } from '../../common/enums';

export class CreateBookingDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  roomId: number;

  @ApiProperty({ example: '2024-06-15' })
  @IsDateString()
  checkInDate: string;

  @ApiProperty({ example: '2024-06-18' })
  @IsDateString()
  checkOutDate: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  guestCount: number;

  @ApiProperty({ example: 'Non-smoking room, high floor', required: false })
  @IsOptional()
  @IsString()
  specialRequests?: string;
}

export class UpdateBookingDto {
  @ApiProperty({ enum: BookingStatus, example: BookingStatus.CANCELLED, required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}

export class BookingResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  roomId: number;

  @ApiProperty()
  checkInDate: Date;

  @ApiProperty()
  checkOutDate: Date;

  @ApiProperty()
  totalPrice: number;

  @ApiProperty({ enum: BookingStatus })
  status: BookingStatus;

  @ApiProperty()
  guestCount: number;

  @ApiProperty()
  specialRequests: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  user?: any;

  @ApiProperty()
  room?: any;

  @ApiProperty()
  payment?: any;
}

export class BookingQueryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  roomId?: number;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
