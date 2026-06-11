import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
export declare class BookingsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private prisma;
    server: Server;
    constructor(prisma: PrismaService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinBooking(data: {
        bookingId: string;
    }, client: Socket): {
        status: string;
        room: string;
    };
    handleUpdateLocation(data: {
        bookingId: string;
        partnerId: string;
        latitude: number;
        longitude: number;
    }, client: Socket): Promise<{
        status: string;
    }>;
}
