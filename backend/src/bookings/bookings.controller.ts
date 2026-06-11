import { Controller, Post, Get, Body, Param, Put, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // Vehicles
  @Post('vehicles')
  @Roles('CUSTOMER')
  async createVehicle(@Request() req: any, @Body() body: any) {
    return this.bookingsService.createVehicle(req.user.id, body);
  }

  @Get('vehicles')
  @Roles('CUSTOMER')
  async getVehicles(@Request() req: any) {
    return this.bookingsService.getVehicles(req.user.id);
  }

  // Bookings
  @Post('bookings')
  @Roles('CUSTOMER')
  async createBooking(@Request() req: any, @Body() body: any) {
    return this.bookingsService.createBooking(req.user.id, body);
  }

  @Get('bookings/active')
  async getActiveBookings(@Request() req: any) {
    return this.bookingsService.getActiveBookings(req.user.id, req.user.role);
  }

  @Get('bookings/available')
  @Roles('PARTNER')
  async getAvailableBookings() {
    return this.bookingsService.getAvailableBookings();
  }

  @Put('bookings/:id/accept')
  @Roles('PARTNER')
  async acceptBooking(@Param('id') id: string, @Request() req: any) {
    return this.bookingsService.acceptBooking(id, req.user.id);
  }

  @Put('bookings/:id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.bookingsService.updateBookingStatus(id, status);
  }

  @Post('bookings/:id/review')
  @Roles('CUSTOMER')
  async addReview(@Param('id') id: string, @Body() body: any) {
    return this.bookingsService.addReview(id, body.rating, body.reviewContent);
  }

  @Get('admin/bookings')
  @Roles('ADMIN')
  async getAllBookings() {
    return this.bookingsService.getAllBookings();
  }
}
