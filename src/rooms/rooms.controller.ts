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
import { RoomsService } from './rooms.service';
import { CreateRoomDto, UpdateRoomDto, RoomResponseDto } from './dto/room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Rooms')
@Controller('rooms')
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all rooms' })
  @ApiResponse({ status: 200, type: [RoomResponseDto] })
  findAll(@Query('hotelId', ParseIntPipe) hotelId?: number) {
    return this.roomsService.findAll(hotelId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get room by ID' })
  @ApiResponse({ status: 200, type: RoomResponseDto })
  @ApiResponse({ status: 404, description: 'Room not found' })
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.findById(id);
  }

  @Get('hotel/:hotelId')
  @ApiOperation({ summary: 'Get rooms by hotel ID' })
  @ApiResponse({ status: 200, type: [RoomResponseDto] })
  findByHotel(@Param('hotelId', ParseIntPipe) hotelId: number) {
    return this.roomsService.findByHotel(hotelId);
  }

  @Post(':hotelId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new room for a hotel' })
  @ApiResponse({ status: 201, type: RoomResponseDto })
  create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() dto: CreateRoomDto,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.roomsService.create(hotelId, dto, userId, userRole);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update room' })
  @ApiResponse({ status: 200, type: RoomResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomDto,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.roomsService.update(id, dto, userId, userRole);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete room' })
  @ApiResponse({ status: 204 })
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.roomsService.delete(id, userId, userRole);
  }
}
