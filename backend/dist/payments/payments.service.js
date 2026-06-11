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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const razorpay_1 = __importDefault(require("razorpay"));
let PaymentsService = PaymentsService_1 = class PaymentsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(PaymentsService_1.name);
        this.isMock = false;
        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keyId || !keySecret || keyId.includes('placeholder')) {
            this.isMock = true;
            this.logger.warn('⚠️ [PaymentsService] Razorpay keys not provided or invalid. Running in MOCK Mode.');
        }
        else {
            try {
                this.razorpay = new razorpay_1.default({
                    key_id: keyId,
                    key_secret: keySecret,
                });
                this.logger.log('💳 [PaymentsService] Razorpay client initialized successfully.');
            }
            catch (err) {
                this.isMock = true;
                this.logger.error('❌ [PaymentsService] Failed to initialize Razorpay client. Falling back to MOCK mode.', err.message);
            }
        }
    }
    async createPaymentOrder(bookingId, amount) {
        const amountInPaise = Math.round(amount * 100);
        const receipt = `rcpt_${bookingId.substring(0, 10)}`;
        if (this.isMock) {
            const mockOrderId = `pay_ord_mock_${Date.now()}`;
            this.logger.log(`[Mock Razorpay] Creating order: ${mockOrderId} for Booking: ${bookingId} (Amount: ${amount})`);
            await this.prisma.booking.update({
                where: { id: bookingId },
                data: { orderId: mockOrderId },
            });
            return {
                id: mockOrderId,
                entity: 'order',
                amount: amountInPaise,
                currency: 'INR',
                receipt,
                status: 'created',
                notes: { bookingId },
            };
        }
        try {
            const options = {
                amount: amountInPaise,
                currency: 'INR',
                receipt,
                notes: { bookingId },
            };
            const order = await this.razorpay.orders.create(options);
            await this.prisma.booking.update({
                where: { id: bookingId },
                data: { orderId: order.id },
            });
            return order;
        }
        catch (error) {
            this.logger.error(`Failed to create Razorpay order: ${error.message}`);
            throw error;
        }
    }
    async verifyWebhook(body, signature) {
        if (this.isMock) {
            this.logger.log('[Mock Razorpay] Webhook signature verified. Processing transaction...');
            await this.processWebhookEvent(body);
            return { status: 'ok', verified: true };
        }
        try {
            const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
            const isValid = razorpay_1.default.validateWebhookSignature(JSON.stringify(body), signature, webhookSecret);
            if (!isValid) {
                this.logger.warn('❌ [PaymentsService] Invalid Razorpay webhook signature');
                return { status: 'failed', verified: false };
            }
            await this.processWebhookEvent(body);
            return { status: 'ok', verified: true };
        }
        catch (error) {
            this.logger.error(`Webhook signature verification error: ${error.message}`);
            return { status: 'error', verified: false };
        }
    }
    async processWebhookEvent(payload) {
        const event = payload.event;
        const payment = payload.payload.payment.entity;
        const orderId = payment.order_id;
        const paymentId = payment.id;
        this.logger.log(`Processing Payment Event: ${event} for order: ${orderId}`);
        if (event === 'payment.captured') {
            const bookings = await this.prisma.booking.findMany({
                where: { orderId },
            });
            if (bookings.length > 0) {
                const booking = bookings[0];
                await this.prisma.booking.update({
                    where: { id: booking.id },
                    data: {
                        paymentStatus: 'PAID',
                        paymentId,
                        status: 'ACCEPTED',
                    },
                });
                this.logger.log(`Booking ${booking.id} updated to PAID status.`);
            }
        }
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map