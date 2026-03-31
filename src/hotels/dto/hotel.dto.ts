import { IsString, IsOptional, IsEnum, IsInt, Min, IsArray, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { HotelStatus } from '../../common/enums';
import { Type } from 'class-transformer';

export class CreateHotelDto {
  @ApiProperty({ example: 'Grand Hotel' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'A luxurious hotel in the heart of the city', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'New York' })
  @IsString()
  location: string;

  @ApiProperty({ example: '123 Main St, New York, NY 10001' })
  @IsString()
  address: string;

  @ApiProperty({ example: ['https://example.com/image1.jpg'], required: false })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];
}

export class UpdateHotelDto {
  @ApiProperty({ example: 'Grand Hotel', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'A luxurious hotel in the heart of the city', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'New York', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: '123 Main St, New York, NY 10001', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: ['https://example.com/image1.jpg'], required: false })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  images?: string[];

  @ApiProperty({ enum: HotelStatus, example: HotelStatus.APPROVED, required: false })
  @IsOptional()
  @IsEnum(HotelStatus)
  status?: HotelStatus;
}

export class HotelResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  ownerId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  location: string;

  @ApiProperty()
  address: string;

  @ApiProperty({ enum: HotelStatus })
  status: HotelStatus;

  @ApiProperty()
  images: string[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  rooms?: any[];

  @ApiProperty()
  reviews?: any[];
}

export class HotelQueryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(HotelStatus)
  status?: HotelStatus;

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
