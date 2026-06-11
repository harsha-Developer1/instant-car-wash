import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    createOrder(bookingId: string, amount: number): Promise<any>;
    handleWebhook(body: any, signature: string): Promise<{
        status: string;
        verified: boolean;
    }>;
}
