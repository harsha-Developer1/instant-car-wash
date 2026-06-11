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
exports.BookingsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const prisma_service_1 = require("../prisma/prisma.service");
let BookingsGateway = class BookingsGateway {
    constructor(prisma) {
        this.prisma = prisma;
    }
    handleConnection(client) {
        console.log(`📡 Socket Client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        console.log(`🔌 Socket Client disconnected: ${client.id}`);
    }
    handleJoinBooking(data, client) {
        client.join(data.bookingId);
        console.log(`➡️ Client ${client.id} joined room: ${data.bookingId}`);
        return { status: 'joined', room: data.bookingId };
    }
    async handleUpdateLocation(data, client) {
        const { bookingId, partnerId, latitude, longitude } = data;
        console.log(`📍 Location update from partner ${partnerId} on booking ${bookingId}: Lat ${latitude}, Lng ${longitude}`);
        try {
            await this.prisma.partnerProfile.update({
                where: { partnerId },
                data: { latitude, longitude },
            });
        }
        catch (e) {
            console.error('Error updating partner coordinates:', e.message);
        }
        this.server.to(bookingId).emit('locationUpdated', {
            bookingId,
            latitude,
            longitude,
            timestamp: new Date().toISOString(),
        });
        return { status: 'location_relayed' };
    }
};
exports.BookingsGateway = BookingsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], BookingsGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinBooking'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], BookingsGateway.prototype, "handleJoinBooking", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('updateLocation'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], BookingsGateway.prototype, "handleUpdateLocation", null);
exports.BookingsGateway = BookingsGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
        namespace: 'tracking',
    }),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingsGateway);
//# sourceMappingURL=bookings.gateway.js.map