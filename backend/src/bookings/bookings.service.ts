import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Vehicle Management
  async createVehicle(userId: string, data: any) {
    const { make, model, licensePlate, color, year } = data;
    
    // Check if plate already exists
    const existing = await this.prisma.vehicle.findUnique({ where: { licensePlate } });
    if (existing) {
      throw new BadRequestException('A vehicle with this license plate is already registered');
    }

    return this.prisma.vehicle.create({
      data: {
        userId,
        make,
        model,
        licensePlate,
        color,
        year: parseInt(year, 10),
      },
    });
  }

  async getVehicles(userId: string) {
    return this.prisma.vehicle.findMany({
      where: { userId },
    });
  }

  // Booking CRUD
  async createBooking(customerId: string, data: any) {
    const { vehicleId, totalAmount, serviceLat, serviceLng, scheduledAt } = data;

    // Verify vehicle belongs to user
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.userId !== customerId) {
      throw new BadRequestException('Invalid vehicle selection');
    }

    // Check if customer already has an active booking (PENDING, ACCEPTED, or IN_PROGRESS)
    const activeBooking = await this.prisma.booking.findFirst({
      where: {
        customerId,
        status: {
          in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'] as any
        }
      }
    });

    if (activeBooking) {
      throw new BadRequestException('You already have an active booking in progress');
    }

    return this.prisma.booking.create({
      data: {
        customerId,
        vehicleId,
        totalAmount: parseFloat(totalAmount),
        serviceLat: parseFloat(serviceLat),
        serviceLng: parseFloat(serviceLng),
        scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
        status: 'PENDING',
        paymentStatus: 'PENDING',
      },
    });
  }

  async acceptBooking(bookingId: string, partnerUserId: string) {
    const partnerProfile = await this.prisma.partnerProfile.findUnique({
      where: { partnerId: partnerUserId },
    });

    if (!partnerProfile) {
      throw new NotFoundException('Partner profile not found');
    }

    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'PENDING') {
      throw new BadRequestException('This booking is already accepted or closed');
    }

    // Assign partner and update booking status
    return this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        partnerId: partnerProfile.id,
        status: 'ACCEPTED',
      },
    });
  }

  async updateBookingStatus(bookingId: string, status: any) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const updateData: any = { status };
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
      updateData.paymentStatus = 'PAID'; // Automatically mock pay on completion for ease
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
    });
  }

  async addReview(bookingId: string, rating: number, reviewContent: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'COMPLETED') {
      throw new BadRequestException('Reviews can only be added to completed bookings');
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        rating,
        reviewContent,
      },
    });
  }

  async getActiveBookings(userId: string, role: string) {
    if (role === 'CUSTOMER') {
      return this.prisma.booking.findMany({
        where: {
          customerId: userId,
          status: {
            in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'] as any
          }
        },
      });
    } else if (role === 'PARTNER') {
      const partnerProfile = await this.prisma.partnerProfile.findUnique({
        where: { partnerId: userId },
      });
      if (!partnerProfile) return [];

      return this.prisma.booking.findMany({
        where: {
          partnerId: partnerProfile.id,
          status: {
            in: ['ACCEPTED', 'IN_PROGRESS'] as any
          }
        },
      });
    }
    return [];
  }

  async getAllBookings() {
    return this.prisma.booking.findMany();
  }

  async getAvailableBookings() {
    return this.prisma.booking.findMany({
      where: { status: 'PENDING' },
    });
  }
}
