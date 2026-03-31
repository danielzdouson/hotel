import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchHotelsDto, RoomAvailabilityDto } from './dto/search.dto';
import { BookingStatus } from '../common/enums';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchHotels(query: SearchHotelsDto) {
    const {
      location,
      checkInDate,
      checkOutDate,
      minPrice,
      maxPrice,
      guests,
      page = 1,
      limit = 10,
    } = query;

    const skip = (page - 1) * limit;

    // Build hotel filter
    const hotelWhere: any = {
      status: 'APPROVED', // Only show approved hotels
    };

    if (location) {
      hotelWhere.location = { contains: location, mode: 'insensitive' };
    }

    // Build room filter
    const roomWhere: any = {};

    if (minPrice !== undefined || maxPrice !== undefined) {
      roomWhere.pricePerNight = {};
      if (minPrice !== undefined) {
        roomWhere.pricePerNight.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        roomWhere.pricePerNight.lte = maxPrice;
      }
    }

    if (guests) {
      roomWhere.capacity = { gte: guests };
    }

    // Get hotels with rooms
    const [hotels, total] = await Promise.all([
      this.prisma.hotel.findMany({
        where: hotelWhere,
        include: {
          rooms: {
            where: roomWhere,
            include: {
              _count: {
                select: { bookings: true },
              },
            },
          },
          _count: {
            select: { reviews: true },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.hotel.count({ where: hotelWhere }),
    ]);

    // If dates are provided, check availability for each room
    let results = hotels;
    if (checkInDate && checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);

      results = await Promise.all(
        hotels.map(async (hotel) => {
          const availableRooms = await Promise.all(
            hotel.rooms.map(async (room) => {
              const availability = await this.checkRoomAvailability(
                room.id,
                checkIn,
                checkOut,
              );
              return {
                ...room,
                availability,
              };
            }),
          );

          return {
            ...hotel,
            rooms: availableRooms.filter((r: any) => r.availability.isAvailable),
          };
        }),
      );

      // Filter out hotels with no available rooms
      results = results.filter((hotel) => hotel.rooms.length > 0);
    }

    return {
      data: results,
      meta: {
        page,
        limit,
        total: checkInDate && checkOutDate ? results.length : total,
        totalPages: Math.ceil((checkInDate && checkOutDate ? results.length : total) / limit),
      },
    };
  }

  async checkRoomAvailability(
    roomId: number,
    checkInDate: Date,
    checkOutDate: Date,
  ): Promise<RoomAvailabilityDto> {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        hotel: {
          select: { id: true, name: true, location: true },
        },
      },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Count overlapping confirmed bookings
    const bookedUnits = await this.prisma.booking.count({
      where: {
        roomId,
        status: BookingStatus.CONFIRMED,
        AND: [
          { checkInDate: { lt: checkOutDate } },
          { checkOutDate: { gt: checkInDate } },
        ],
      },
    });

    const availableUnits = room.totalUnits - bookedUnits;
    const isAvailable = availableUnits > 0;

    // Calculate nights and total price
    const nights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    const totalPrice = room.pricePerNight * nights;

    return {
      room,
      isAvailable,
      availableUnits,
      totalUnits: room.totalUnits,
      pricePerNight: Number(room.pricePerNight),
      totalPrice: Number(totalPrice),
    };
  }

  async getAvailableRoomsForHotel(
    hotelId: number,
    checkInDate: string,
    checkOutDate: string,
  ) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId, status: 'APPROVED' },
      include: {
        rooms: true,
      },
    });

    if (!hotel) {
      throw new Error('Hotel not found or not approved');
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    const roomAvailabilities = await Promise.all(
      hotel.rooms.map(async (room) => {
        const availability = await this.checkRoomAvailability(room.id, checkIn, checkOut);
        return availability;
      }),
    );

    return {
      hotel: {
        id: hotel.id,
        name: hotel.name,
        location: hotel.location,
        address: hotel.address,
      },
      availableRooms: roomAvailabilities.filter((r) => r.isAvailable),
    };
  }
}
