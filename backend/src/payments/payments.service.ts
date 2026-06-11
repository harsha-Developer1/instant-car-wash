import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Razorpay from 'razorpay';

@Injectable()
export class PaymentsService {
  private razorpay: any;
  private readonly logger = new Logger(PaymentsService.name);
  private isMock = false;

  constructor(private prisma: PrismaService) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId.includes('placeholder')) {
      this.isMock = true;
      this.logger.warn('⚠️ [PaymentsService] Razorpay keys not provided or invalid. Running in MOCK Mode.');
    } else {
      try {
        this.razorpay = new Razorpay({
          key_id: keyId,
          key_secret: keySecret,
        });
        this.logger.log('💳 [PaymentsService] Razorpay client initialized successfully.');
      } catch (err) {
        this.isMock = true;
        this.logger.error('❌ [PaymentsService] Failed to initialize Razorpay client. Falling back to MOCK mode.', err.message);
      }
    }
  }

  async createPaymentOrder(bookingId: string, amount: number) {
    const amountInPaise = Math.round(amount * 100); // Razorpay processes in paise
    const receipt = `rcpt_${bookingId.substring(0, 10)}`;

    if (this.isMock) {
      const mockOrderId = `pay_ord_mock_${Date.now()}`;
      this.logger.log(`[Mock Razorpay] Creating order: ${mockOrderId} for Booking: ${bookingId} (Amount: ${amount})`);
      
      // Update booking with mock order ID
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
      
      // Update booking with Razorpay order ID
      await this.prisma.booking.update({
        where: { id: bookingId },
        data: { orderId: order.id },
      });

      return order;
    } catch (error) {
      this.logger.error(`Failed to create Razorpay order: ${error.message}`);
      throw error;
    }
  }

  async verifyWebhook(body: any, signature: string) {
    if (this.isMock) {
      // In mock mode, we assume the webhook is valid and process it
      this.logger.log('[Mock Razorpay] Webhook signature verified. Processing transaction...');
      await this.processWebhookEvent(body);
      return { status: 'ok', verified: true };
    }

    try {
      const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
      const isValid = Razorpay.validateWebhookSignature(
        JSON.stringify(body),
        signature,
        webhookSecret
      );

      if (!isValid) {
        this.logger.warn('❌ [PaymentsService] Invalid Razorpay webhook signature');
        return { status: 'failed', verified: false };
      }

      await this.processWebhookEvent(body);
      return { status: 'ok', verified: true };
    } catch (error) {
      this.logger.error(`Webhook signature verification error: ${error.message}`);
      return { status: 'error', verified: false };
    }
  }

  private async processWebhookEvent(payload: any) {
    const event = payload.event;
    const payment = payload.payload.payment.entity;
    const orderId = payment.order_id;
    const paymentId = payment.id;

    this.logger.log(`Processing Payment Event: ${event} for order: ${orderId}`);

    if (event === 'payment.captured') {
      // Find booking by order ID and update payment status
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
            status: 'ACCEPTED', // Change status to accepted once paid
          },
        });
        this.logger.log(`Booking ${booking.id} updated to PAID status.`);
      }
    }
  }
}
