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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsController = void 0;
const common_1 = require("@nestjs/common");
const bookings_service_1 = require("./bookings.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let BookingsController = class BookingsController {
    constructor(bookingsService) {
        this.bookingsService = bookingsService;
    }
    async createVehicle(req, body) {
        return this.bookingsService.createVehicle(req.user.id, body);
    }
    async getVehicles(req) {
        return this.bookingsService.getVehicles(req.user.id);
    }
    async createBooking(req, body) {
        return this.bookingsService.createBooking(req.user.id, body);
    }
    async getActiveBookings(req) {
        return this.bookingsService.getActiveBookings(req.user.id, req.user.role);
    }
    async getAvailableBookings() {
        return this.bookingsService.getAvailableBookings();
    }
    async acceptBooking(id, req) {
        return this.bookingsService.acceptBooking(id, req.user.id);
    }
    async updateStatus(id, status) {
        return this.bookingsService.updateBookingStatus(id, status);
    }
    async addReview(id, body) {
        return this.bookingsService.addReview(id, body.rating, body.reviewContent);
    }
    async getAllBookings() {
        return this.bookingsService.getAllBookings();
    }
};
exports.BookingsController = BookingsController;
__decorate([
    (0, common_1.Post)('vehicles'),
    (0, roles_decorator_1.Roles)('CUSTOMER'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "createVehicle", null);
__decorate([
    (0, common_1.Get)('vehicles'),
    (0, roles_decorator_1.Roles)('CUSTOMER'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getVehicles", null);
__decorate([
    (0, common_1.Post)('bookings'),
    (0, roles_decorator_1.Roles)('CUSTOMER'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "createBooking", null);
__decorate([
    (0, common_1.Get)('bookings/active'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getActiveBookings", null);
__decorate([
    (0, common_1.Get)('bookings/available'),
    (0, roles_decorator_1.Roles)('PARTNER'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getAvailableBookings", null);
__decorate([
    (0, common_1.Put)('bookings/:id/accept'),
    (0, roles_decorator_1.Roles)('PARTNER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "acceptBooking", null);
__decorate([
    (0, common_1.Put)('bookings/:id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)('bookings/:id/review'),
    (0, roles_decorator_1.Roles)('CUSTOMER'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "addReview", null);
__decorate([
    (0, common_1.Get)('admin/bookings'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getAllBookings", null);
exports.BookingsController = BookingsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [bookings_service_1.BookingsService])
], BookingsController);
//# sourceMappingURL=bookings.controller.js.map