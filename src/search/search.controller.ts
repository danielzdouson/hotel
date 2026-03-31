import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchHotelsDto, HotelAvailabilityDto } from './dto/search.dto';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get('hotels')
  @ApiOperation({ summary: 'Search hotels with filters and availability' })
  @ApiResponse({ status: 200, description: 'List of hotels with availability' })
  searchHotels(@Query() query: SearchHotelsDto) {
    return this.searchService.searchHotels(query);
  }

  @Get('hotels/:hotelId/availability')
  @ApiOperation({ summary: 'Get available rooms for a hotel on specific dates' })
  @ApiResponse({ status: 200, type: HotelAvailabilityDto })
  async getHotelAvailability(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Query('checkInDate') checkInDate: string,
    @Query('checkOutDate') checkOutDate: string,
  ) {
    return this.searchService.getAvailableRoomsForHotel(
      hotelId,
      checkInDate,
      checkOutDate,
    );
  }
}
