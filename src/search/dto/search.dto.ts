import { IsString, IsOptional, IsNumber, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SearchHotelsDto {
  @ApiProperty({ example: 'New York', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: '2024-06-15', required: false })
  @IsOptional()
  @IsDateString()
  checkInDate?: string;

  @ApiProperty({ example: '2024-06-18', required: false })
  @IsOptional()
  @IsDateString()
  checkOutDate?: string;

  @ApiProperty({ example: 100, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ example: 500, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({ example: 2, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  guests?: number;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  limit?: number = 10;
}

export class HotelAvailabilityDto {
  @ApiProperty()
  hotel: any;

  @ApiProperty()
  availableRooms: any[];
}

export class RoomAvailabilityDto {
  @ApiProperty()
  room: any;

  @ApiProperty()
  isAvailable: boolean;

  @ApiProperty()
  availableUnits: number;

  @ApiProperty()
  totalUnits: number;

  @ApiProperty()
  pricePerNight: number;

  @ApiProperty()
  totalPrice: number;
}
