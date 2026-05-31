import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class TicketsGateway {
  @WebSocketServer()
  server: Server;

  emitSeatUpdate(tripId: string, ticketId: string, status: string) {
    this.server.emit(`seats-${tripId}`, { ticketId, status });
  }
} 