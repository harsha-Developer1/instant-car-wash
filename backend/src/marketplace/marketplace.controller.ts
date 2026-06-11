import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private marketplaceService: MarketplaceService) {}

  @Get('products')
  async getProducts() {
    return this.marketplaceService.getProducts();
  }

  @Get('products/:id')
  async getProduct(@Param('id') id: string) {
    return this.marketplaceService.getProductById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('products')
  @Roles('ADMIN')
  async createProduct(@Body() body: any) {
    return this.marketplaceService.createProduct(body);
  }

  @Get('subscriptions')
  async getSubscriptions() {
    return this.marketplaceService.getSubscriptionBundles();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('subscriptions')
  @Roles('ADMIN')
  async createSubscriptionBundle(@Body() body: any) {
    return this.marketplaceService.createSubscriptionBundle(body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('subscriptions/buy')
  async buySubscription(@Request() req: any, @Body('bundleId') bundleId: string) {
    return this.marketplaceService.buySubscription(req.user.id, bundleId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-subscriptions')
  async getMySubscriptions(@Request() req: any) {
    return this.marketplaceService.getUserSubscriptions(req.user.id);
  }
}
