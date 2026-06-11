"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let BookingsService = class BookingsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createVehicle(userId, data) {
        const { make, model, licensePlate, color, year } = data;
        const existing = await this.prisma.vehicle.findUnique({ where: { licensePlate } });
        if (existing) {
            throw new common_1.BadRequestException('A vehicle with this license plate is already registered');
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
    async getVehicles(userId) {
        return this.prisma.vehicle.findMany({
            where: { userId },
        });
    }
    async createBooking(customerId, data) {
        const { vehicleId, totalAmount, serviceLat, serviceLng, scheduledAt } = data;
        const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
        if (!vehicle || vehicle.userId !== customerId) {
            throw new common_1.BadRequestException('Invalid vehicle selection');
        }
        const activeBooking = await this.prisma.booking.findFirst({
            where: {
                customerId,
                status: {
                    in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS']
                }
            }
        });
        if (activeBooking) {
            throw new common_1.BadRequestException('You already have an active booking in progress');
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
    async acceptBooking(bookingId, partnerUserId) {
        const partnerProfile = await this.prisma.partnerProfile.findUnique({
            where: { partnerId: partnerUserId },
        });
        if (!partnerProfile) {
            throw new common_1.NotFoundException('Partner profile not found');
        }
        const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        if (booking.status !== 'PENDING') {
            throw new common_1.BadRequestException('This booking is already accepted or closed');
        }
        return this.prisma.booking.update({
            where: { id: bookingId },
            data: {
                partnerId: partnerProfile.id,
                status: 'ACCEPTED',
            },
        });
    }
    async updateBookingStatus(bookingId, status) {
        const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        const updateData = { status };
        if (status === 'COMPLETED') {
            updateData.completedAt = new Date();
            updateData.paymentStatus = 'PAID';
        }
        return this.prisma.booking.update({
            where: { id: bookingId },
            data: updateData,
        });
    }
    async addReview(bookingId, rating, reviewContent) {
        const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        if (booking.status !== 'COMPLETED') {
            throw new common_1.BadRequestException('Reviews can only be added to completed bookings');
        }
        return this.prisma.booking.update({
            where: { id: bookingId },
            data: {
                rating,
                reviewContent,
            },
        });
    }
    async getActiveBookings(userId, role) {
        if (role === 'CUSTOMER') {
            return this.prisma.booking.findMany({
                where: {
                    customerId: userId,
                    status: {
                        in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS']
                    }
                },
            });
        }
        else if (role === 'PARTNER') {
            const partnerProfile = await this.prisma.partnerProfile.findUnique({
                where: { partnerId: userId },
            });
            if (!partnerProfile)
                return [];
            return this.prisma.booking.findMany({
                where: {
                    partnerId: partnerProfile.id,
                    status: {
                        in: ['ACCEPTED', 'IN_PROGRESS']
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
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map