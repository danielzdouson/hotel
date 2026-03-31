import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { UserRole } from '../common/enums';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findAll(hotelId?: number) {
    const where = hotelId ? { hotelId } : {};
    return this.prisma.review.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true },
        },
        hotel: {
          select: { id: true, name: true, location: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true },
        },
        hotel: {
          select: { id: true, name: true, location: true },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async findByHotel(hotelId: number) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const reviews = await this.prisma.review.findMany({
      where: { hotelId },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      reviews,
      meta: {
        total: reviews.length,
        averageRating: Number(avgRating.toFixed(2)),
      },
    };
  }

  async create(userId: number, dto: CreateReviewDto) {
    // Verify hotel exists
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: dto.hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    // Check if user has already reviewed this hotel
    const existingReview = await this.prisma.review.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId: dto.hotelId,
        },
      },
    });

    if (existingReview) {
      throw new ConflictException('You have already reviewed this hotel');
    }

    // Optional: Check if user has a completed booking at this hotel
    const hasBooking = await this.prisma.booking.findFirst({
      where: {
        userId,
        room: {
          hotelId: dto.hotelId,
        },
        status: 'CONFIRMED',
        checkOutDate: { lt: new Date() },
      },
    });

    // For now, we'll allow reviews even without bookings, but you could require it

    return this.prisma.review.create({
      data: {
        userId,
        hotelId: dto.hotelId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
        hotel: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async update(id: number, dto: UpdateReviewDto, userId: number, userRole: UserRole) {
    const review = await this.findById(id);

    // Only review author or admin can update
    if (review.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    return this.prisma.review.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: { id: true, name: true },
        },
        hotel: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async delete(id: number, userId: number, userRole: UserRole) {
    const review = await this.findById(id);

    // Only review author or admin can delete
    if (review.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.prisma.review.delete({ where: { id } });
  }
}
