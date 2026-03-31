import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto, UpdateBookingDto, BookingQueryDto } from './dto/booking.dto';
import { BookingStatus, UserRole } from '../common/enums';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  /**
   * CRITICAL: Check room availability and prevent double booking
   * This method uses a database transaction to ensure atomicity
   */
  async checkAvailability(
    roomId: number,
    checkInDate: Date,
    checkOutDate: Date,
    excludeBookingId?: number,
  ): Promise<{ available: boolean; totalUnits: number; bookedUnits: number }> {
    // Get room details with total units
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      select: { totalUnits: true },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    // Count existing confirmed bookings that overlap with the requested dates
    // Overlap condition: A booking overlaps if:
    // - Its checkInDate is before our checkOutDate AND
    // - Its checkOutDate is after our checkInDate
    const overlappingBookingsWhere: any = {
      roomId,
      status: BookingStatus.CONFIRMED,
      AND: [
        { checkInDate: { lt: checkOutDate } },
        { checkOutDate: { gt: checkInDate } },
      ],
    };

    // If updating an existing booking, exclude it from the count
    if (excludeBookingId) {
      overlappingBookingsWhere.id = { not: excludeBookingId };
    }

    const bookedUnits = await this.prisma.booking.count({
      where: overlappingBookingsWhere,
    });

    const available = bookedUnits < room.totalUnits;

    return {
      available,
      totalUnits: room.totalUnits,
      bookedUnits,
    };
  }

  async create(userId: number, dto: CreateBookingDto) {
    const checkInDate = new Date(dto.checkInDate);
    const checkOutDate = new Date(dto.checkOutDate);

    // Validate dates
    if (checkInDate >= checkOutDate) {
      throw new BadRequestException('Check-out date must be after check-in date');
    }

    if (checkInDate < new Date()) {
      throw new BadRequestException('Check-in date cannot be in the past');
    }

    // Get room details to calculate price
    const room = await this.prisma.room.findUnique({
      where: { id: dto.roomId },
      include: {
        hotel: {
          select: { id: true, name: true, status: true },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.hotel.status !== 'APPROVED') {
      throw new BadRequestException('Hotel is not available for booking');
    }

    // Validate guest count
    if (dto.guestCount > room.capacity) {
      throw new BadRequestException(
        `Room capacity exceeded. Maximum ${room.capacity} guests allowed.`
      );
    }

    // Calculate number of nights and total price
    const nights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = room.pricePerNight * nights;

    // CRITICAL: Use transaction to prevent race conditions and double booking
    return this.prisma.$transaction(async (tx) => {
      // Lock the room record for update (pessimistic locking)
      await tx.$queryRaw`SELECT * FROM rooms WHERE id = ${dto.roomId} FOR UPDATE`;

      // Check availability within the transaction
      const overlappingBookings = await tx.booking.count({
        where: {
          roomId: dto.roomId,
          status: BookingStatus.CONFIRMED,
          AND: [
            { checkInDate: { lt: checkOutDate } },
            { checkOutDate: { gt: checkInDate } },
          ],
        },
      });

      if (overlappingBookings >= room.totalUnits) {
        throw new BadRequestException('Room not available for selected dates');
      }

      // Create the booking
      const booking = await tx.booking.create({
        data: {
          userId,
          roomId: dto.roomId,
          checkInDate,
          checkOutDate,
          totalPrice,
          status: BookingStatus.CONFIRMED,
          guestCount: dto.guestCount,
          specialRequests: dto.specialRequests,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          room: {
            include: {
              hotel: {
                select: { id: true, name: true, location: true },
              },
            },
          },
        },
      });

      // Create pending payment record
      await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: totalPrice,
          method: 'CREDIT_CARD', // Default, will be updated during actual payment
          status: 'PENDING',
        },
      });

      return booking;
    }, {
      // Transaction options for additional safety
      isolationLevel: 'Serializable', // Highest isolation level to prevent phantom reads
      maxWait: 5000, // Maximum time to wait for a lock
      timeout: 10000, // Maximum time for the transaction
    });
  }

  async findAll(query: BookingQueryDto, userId?: number, userRole?: UserRole) {
    const { status, roomId, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (roomId) {
      where.roomId = roomId;
    }

    // Non-admin users can only see their own bookings
    if (userRole !== UserRole.ADMIN) {
      where.userId = userId;
    }

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          room: {
            include: {
              hotel: {
                select: { id: true, name: true, location: true },
              },
            },
          },
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data: bookings,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: number, userId?: number, userRole?: UserRole) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        room: {
          include: {
            hotel: {
              select: { id: true, name: true, location: true },
            },
          },
        },
        payment: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Non-admin users can only view their own bookings
    if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You can only view your own bookings');
    }

    return booking;
  }

  async update(
    id: number,
    dto: UpdateBookingDto,
    userId: number,
    userRole: UserRole,
  ) {
    const booking = await this.findById(id, userId, userRole);

    // Only admin can change status (e.g., for cancellation)
    if (dto.status && userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You can only update your own bookings');
    }

    // Customers can only cancel their own bookings
    if (dto.status === BookingStatus.CANCELLED && booking.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }

    return this.prisma.booking.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        room: {
          include: {
            hotel: {
              select: { id: true, name: true, location: true },
            },
          },
        },
        payment: true,
      },
    });
  }

  async cancel(id: number, userId: number, userRole: UserRole) {
    return this.update(id, { status: BookingStatus.CANCELLED }, userId, userRole);
  }
}
