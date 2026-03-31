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
import { HotelsService } from './hotels.service';
import { CreateHotelDto, UpdateHotelDto, HotelResponseDto, HotelQueryDto } from './dto/hotel.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Hotels')
@Controller('hotels')
export class HotelsController {
  constructor(private hotelsService: HotelsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all hotels with filters' })
  @ApiResponse({ status: 200, description: 'List of hotels' })
  findAll(@Query() query: HotelQueryDto) {
    return this.hotelsService.findAll(query);
  }

  @Get('my-hotels')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get hotels owned by current user' })
  @ApiResponse({ status: 200, type: [HotelResponseDto] })
  findMyHotels(@CurrentUser('sub') userId: number) {
    return this.hotelsService.findByOwner(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hotel by ID' })
  @ApiResponse({ status: 200, type: HotelResponseDto })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new hotel' })
  @ApiResponse({ status: 201, type: HotelResponseDto })
  create(
    @Body() dto: CreateHotelDto,
    @CurrentUser('sub') userId: number,
  ) {
    return this.hotelsService.create(userId, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update hotel' })
  @ApiResponse({ status: 200, type: HotelResponseDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHotelDto,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.hotelsService.update(id, dto, userId, userRole);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.HOTEL_OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete hotel' })
  @ApiResponse({ status: 204 })
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('sub') userId: number,
    @CurrentUser('role') userRole: UserRole,
  ) {
    return this.hotelsService.delete(id, userId, userRole);
  }

  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve hotel (Admin only)' })
  @ApiResponse({ status: 200, type: HotelResponseDto })
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsService.approve(id);
  }
}
