import { IsString, IsOptional, IsInt, Min, IsNumber, IsPositive, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateRoomDto {
  @ApiProperty({ example: 'Deluxe Suite' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Spacious suite with king bed and city view', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 199.99 })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  pricePerNight: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  capacity: number;

  @ApiProperty({ example: 5, description: 'Total number of units available for this room type' })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  totalUnits: number;

  @ApiProperty({ example: ['WiFi', 'TV', 'Mini Bar'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiProperty({ example: ['https://example.com/room1.jpg'], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];
}

export class UpdateRoomDto {
  @ApiProperty({ example: 'Deluxe Suite', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Spacious suite with king bed', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 199.99, required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  pricePerNight?: number;

  @ApiProperty({ example: 2, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  totalUnits?: number;

  @ApiProperty({ example: ['WiFi', 'TV'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiProperty({ example: ['https://example.com/room1.jpg'], required: false })
  @IsOptional()
  @IsArray()
  images?: string[];
}

export class RoomResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  hotelId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  pricePerNight: number;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  totalUnits: number;

  @ApiProperty()
  amenities: string[];

  @ApiProperty()
  images: string[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  hotel?: any;

  @ApiProperty()
  bookings?: any[];
}
