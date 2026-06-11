import { PrismaService } from '../prisma/prisma.service';
export declare class MarketplaceService {
    private prisma;
    constructor(prisma: PrismaService);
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
    getProductById(id: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        price: number;
        imageUrl: string | null;
        stock: number;
    }>;
    createProduct(data: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        price: number;
        imageUrl: string | null;
        stock: number;
    }>;
    getSubscriptionBundles(): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string;
        price: number;
        washesCount: number;
        validityDays: number;
    }[]>;
    createSubscriptionBundle(data: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        description: string;
        price: number;
        washesCount: number;
        validityDays: number;
    }>;
    buySubscription(userId: string, bundleId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        remainingWashes: number;
        endsAt: Date;
        bundleId: string;
    }>;
    getUserSubscriptions(userId: string): Promise<{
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
