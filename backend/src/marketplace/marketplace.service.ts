import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MarketplaceService {
  constructor(private prisma: PrismaService) {}

  // Product CRUD
  async getProducts() {
    return this.prisma.product.findMany();
  }

  async getProductById(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async createProduct(data: any) {
    return this.prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: parseFloat(data.price),
        imageUrl: data.imageUrl,
        stock: parseInt(data.stock || 0, 10),
      },
    });
  }

  // Subscription Bundles
  async getSubscriptionBundles() {
    return this.prisma.subscriptionBundle.findMany();
  }

  async createSubscriptionBundle(data: any) {
    return this.prisma.subscriptionBundle.create({
      data: {
        name: data.name,
        description: data.description,
        price: parseFloat(data.price),
        washesCount: parseInt(data.washesCount, 10),
        validityDays: parseInt(data.validityDays, 10),
      },
    });
  }

  async buySubscription(userId: string, bundleId: string) {
    const bundle = await this.prisma.subscriptionBundle.findUnique({
      where: { id: bundleId },
    });

    if (!bundle) throw new NotFoundException('Subscription bundle not found');

    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + bundle.validityDays);

    return this.prisma.userSubscription.create({
      data: {
        userId,
        bundleId,
        status: 'ACTIVE',
        remainingWashes: bundle.washesCount,
        endsAt,
      },
    });
  }

  async getUserSubscriptions(userId: string) {
    return this.prisma.userSubscription.findMany({
      where: { userId },
    });
  }
}
