import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingDto, BookingResponseDto, BookingQueryDto } from './dto/booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all bookings (Admin sees all, users see own)' })
  @ApiResponse({ status: 200, description: 'List of bookings' })
  findAll(
    @Query() query: BookingQueryDto,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.bookingsService.findAll(query, userId, userRole);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  @ApiResponse({ status: 200, type: BookingResponseDto })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  findById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.bookingsService.findById(id, userId, userRole);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiResponse({ status: 201, type: BookingResponseDto })
  @ApiResponse({ status: 400, description: 'Room not available or invalid dates' })
  create(
    @Body() dto: CreateBookingDto,
    @CurrentUser('sub') userId: number,
  ) {
    return this.bookingsService.create(userId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update booking status' })
  @ApiResponse({ status: 200, type: BookingResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookingDto,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.bookingsService.update(id, dto, userId, userRole);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiResponse({ status: 200, type: BookingResponseDto })
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.bookingsService.cancel(id, userId, userRole);
  }

  @Get('availability/:roomId')
  @ApiOperation({ summary: 'Check room availability for date range' })
  @ApiResponse({ status: 200, description: 'Availability status' })
  async checkAvailability(
    @Param('roomId', ParseIntPipe) roomId: number,
    @Query('checkInDate') checkInDate: string,
    @Query('checkOutDate') checkOutDate: string,
  ) {
    return this.bookingsService.checkAvailability(
      roomId,
      new Date(checkInDate),
      new Date(checkOutDate),
    );
  }
}
