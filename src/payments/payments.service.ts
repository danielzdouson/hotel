import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto, UpdatePaymentDto } from './dto/payment.dto';
import { PaymentStatus } from '../common/enums';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.payment.findMany({
      include: {
        booking: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            room: {
              select: { id: true, name: true, hotelId: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            room: {
              select: { id: true, name: true, hotelId: true },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async findByBooking(bookingId: number) {
    return this.prisma.payment.findUnique({
      where: { bookingId },
      include: {
        booking: true,
      },
    });
  }

  async create(dto: CreatePaymentDto) {
    // Verify booking exists
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Check if payment already exists for this booking
    const existingPayment = await this.prisma.payment.findUnique({
      where: { bookingId: dto.bookingId },
    });

    if (existingPayment) {
      throw new Error('Payment already exists for this booking');
    }

    return this.prisma.payment.create({
      data: {
        bookingId: dto.bookingId,
        amount: dto.amount,
        method: dto.method,
        status: PaymentStatus.PENDING,
      },
      include: {
        booking: true,
      },
    });
  }

  async update(id: number, dto: UpdatePaymentDto) {
    await this.findById(id);

    return this.prisma.payment.update({
      where: { id },
      data: dto,
      include: {
        booking: true,
      },
    });
  }

  async processPayment(id: number) {
    // Mock payment processing
    const payment = await this.findById(id);

    if (payment.status !== PaymentStatus.PENDING) {
      throw new Error('Payment is not in pending status');
    }

    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock 90% success rate
    const isSuccessful = Math.random() > 0.1;

    if (isSuccessful) {
      return this.prisma.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.COMPLETED,
          transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        },
        include: {
          booking: true,
        },
      });
    } else {
      return this.prisma.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.FAILED,
        },
        include: {
          booking: true,
        },
      });
    }
  }

  async refund(id: number) {
    const payment = await this.findById(id);

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new Error('Only completed payments can be refunded');
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: PaymentStatus.REFUNDED,
      },
      include: {
        booking: true,
      },
    });
  }
}
