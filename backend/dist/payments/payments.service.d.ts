import { PrismaService } from '../prisma/prisma.service';
export declare class PaymentsService {
    private prisma;
    private razorpay;
    private readonly logger;
    private isMock;
    constructor(prisma: PrismaService);
    createPaymentOrder(bookingId: string, amount: number): Promise<any>;
    verifyWebhook(body: any, signature: string): Promise<{
        status: string;
        verified: boolean;
    }>;
    private processWebhookEvent;
}
