import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto, UpdateRoomDto } from './dto/room.dto';
import { UserRole } from '../common/enums';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async findAll(hotelId?: number) {
    const where = hotelId ? { hotelId } : {};
    return this.prisma.room.findMany({
      where,
      include: {
        hotel: {
          select: { id: true, name: true, location: true },
        },
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        hotel: {
          select: { id: true, name: true, location: true, ownerId: true },
        },
        bookings: {
          where: { status: 'CONFIRMED' },
          select: {
            id: true,
            checkInDate: true,
            checkOutDate: true,
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }

  async findByHotel(hotelId: number) {
    return this.prisma.room.findMany({
      where: { hotelId },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { pricePerNight: 'asc' },
    });
  }

  async create(hotelId: number, dto: CreateRoomDto, userId: number, userRole: UserRole) {
    // Verify hotel exists and belongs to user (or user is admin)
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    if (hotel.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only add rooms to your own hotels');
    }

    return this.prisma.room.create({
      data: {
        name: dto.name,
        description: dto.description,
        pricePerNight: dto.pricePerNight,
        capacity: dto.capacity,
        totalUnits: dto.totalUnits,
        amenities: dto.amenities || [],
        images: dto.images || [],
        hotelId,
      },
      include: {
        hotel: {
          select: { id: true, name: true, location: true },
        },
      },
    });
  }

  async update(id: number, dto: UpdateRoomDto, userId: number, userRole: UserRole) {
    const room = await this.findById(id);

    // Only hotel owner or admin can update
    if (room.hotel.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only update rooms in your own hotels');
    }

    return this.prisma.room.update({
      where: { id },
      data: dto,
      include: {
        hotel: {
          select: { id: true, name: true, location: true },
        },
      },
    });
  }

  async delete(id: number, userId: number, userRole: UserRole) {
    const room = await this.findById(id);

    // Only hotel owner or admin can delete
    if (room.hotel.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete rooms in your own hotels');
    }

    await this.prisma.room.delete({ where: { id } });
  }
}
