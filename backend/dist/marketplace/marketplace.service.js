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
exports.MarketplaceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MarketplaceService = class MarketplaceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProducts() {
        return this.prisma.product.findMany();
    }
    async getProductById(id) {
        const product = await this.prisma.product.findUnique({ where: { id } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async createProduct(data) {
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
    async getSubscriptionBundles() {
        return this.prisma.subscriptionBundle.findMany();
    }
    async createSubscriptionBundle(data) {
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
    async buySubscription(userId, bundleId) {
        const bundle = await this.prisma.subscriptionBundle.findUnique({
            where: { id: bundleId },
        });
        if (!bundle)
            throw new common_1.NotFoundException('Subscription bundle not found');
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
    async getUserSubscriptions(userId) {
        return this.prisma.userSubscription.findMany({
            where: { userId },
        });
    }
};
exports.MarketplaceService = MarketplaceService;
exports.MarketplaceService = MarketplaceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MarketplaceService);
//# sourceMappingURL=marketplace.service.js.map