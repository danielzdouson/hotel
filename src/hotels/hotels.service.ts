import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHotelDto, UpdateHotelDto, HotelQueryDto } from './dto/hotel.dto';
import { UserRole, HotelStatus } from '../common/enums';

@Injectable()
export class HotelsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: HotelQueryDto) {
    const { location, status, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }
    if (status) {
      where.status = status;
    }

    const [hotels, total] = await Promise.all([
      this.prisma.hotel.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: {
            select: { id: true, name: true, email: true },
          },
          _count: {
            select: { rooms: true, reviews: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.hotel.count({ where }),
    ]);

    return {
      data: hotels,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: number) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        rooms: {
          where: { hotelId: id },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { rooms: true, reviews: true },
        },
      },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    return hotel;
  }

  async findByOwner(ownerId: number) {
    return this.prisma.hotel.findMany({
      where: { ownerId },
      include: {
        _count: {
          select: { rooms: true, bookings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(ownerId: number, dto: CreateHotelDto) {
    return this.prisma.hotel.create({
      data: {
        name: dto.name,
        description: dto.description,
        location: dto.location,
        address: dto.address,
        images: dto.images || [],
        ownerId,
        status: HotelStatus.PENDING,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async update(id: number, dto: UpdateHotelDto, userId: number, userRole: UserRole) {
    const hotel = await this.findById(id);

    // Only owner or admin can update
    if (hotel.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only update your own hotels');
    }

    // Only admin can change status
    if (dto.status && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admin can change hotel status');
    }

    return this.prisma.hotel.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        location: dto.location,
        address: dto.address,
        images: dto.images,
        status: dto.status,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async delete(id: number, userId: number, userRole: UserRole) {
    const hotel = await this.findById(id);

    // Only owner or admin can delete
    if (hotel.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete your own hotels');
    }

    await this.prisma.hotel.delete({ where: { id } });
  }

  async approve(id: number) {
    await this.findById(id);

    return this.prisma.hotel.update({
      where: { id },
      data: { status: HotelStatus.APPROVED },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}
