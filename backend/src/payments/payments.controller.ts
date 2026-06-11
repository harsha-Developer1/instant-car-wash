import { Controller, Post, Body, Headers, BadRequestException, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('create-order')
  async createOrder(
    @Body('bookingId') bookingId: string,
    @Body('amount') amount: number,
  ) {
    if (!bookingId || !amount) {
      throw new BadRequestException('bookingId and amount are required');
    }
    return this.paymentsService.createPaymentOrder(bookingId, amount);
  }

  @Post('webhook')
  async handleWebhook(
    @Body() body: any,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    // Note: in mock mode signature might be missing or custom, we verify inside service.
    return this.paymentsService.verifyWebhook(body, signature);
  }
}
