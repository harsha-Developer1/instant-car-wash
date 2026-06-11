import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'tracking',
})
export class BookingsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private prisma: PrismaService) {}

  handleConnection(client: Socket) {
    console.log(`📡 Socket Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`🔌 Socket Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinBooking')
  handleJoinBooking(
    @MessageBody() data: { bookingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(data.bookingId);
    console.log(`➡️ Client ${client.id} joined room: ${data.bookingId}`);
    return { status: 'joined', room: data.bookingId };
  }

  @SubscribeMessage('updateLocation')
  async handleUpdateLocation(
    @MessageBody() data: { bookingId: string; partnerId: string; latitude: number; longitude: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { bookingId, partnerId, latitude, longitude } = data;
    
    console.log(`📍 Location update from partner ${partnerId} on booking ${bookingId}: Lat ${latitude}, Lng ${longitude}`);

    // Update location in database/profile
    try {
      await this.prisma.partnerProfile.update({
        where: { partnerId },
        data: { latitude, longitude },
      });
    } catch (e) {
      console.error('Error updating partner coordinates:', e.message);
    }

    // Broadcast new location to all clients listening to this booking (i.e. the customer)
    this.server.to(bookingId).emit('locationUpdated', {
      bookingId,
      latitude,
      longitude,
      timestamp: new Date().toISOString(),
    });

    return { status: 'location_relayed' };
  }
}
