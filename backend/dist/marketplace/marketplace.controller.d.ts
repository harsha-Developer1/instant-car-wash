import { MarketplaceService } from './marketplace.service';
export declare class MarketplaceController {
    private marketplaceService;
    constructor(marketplaceService: MarketplaceService);
    getProducts(): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        price: number;
        imageUrl: string | null;
        stock: number;
    }[]>;
    getProduct(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        price: number;
        imageUrl: string | null;
        stock: number;
    }>;
    createProduct(body: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        price: number;
        imageUrl: string | null;
        stock: number;
    }>;
    getSubscriptions(): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string;
        price: number;
        washesCount: number;
        validityDays: number;
    }[]>;
    createSubscriptionBundle(body: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string;
        price: number;
        washesCount: number;
        validityDays: number;
    }>;
    buySubscription(req: any, bundleId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        remainingWashes: number;
        endsAt: Date;
        bundleId: string;
    }>;
    getMySubscriptions(req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        remainingWashes: number;
        endsAt: Date;
        bundleId: string;
    }[]>;
}
