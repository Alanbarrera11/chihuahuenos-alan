import { Controller, Get, Post, Delete, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('trip/:tripId')
  @Auth('admin', 'customer')
  findByTrip(@Param('tripId') tripId: string) {
    return this.ticketsService.findByTrip(tripId);
  }

  @Get('my-tickets')
  @Auth('admin', 'customer')
  getMyTickets(@GetUser('userEmail') userEmail: string) {
    return this.ticketsService.findMyTickets(userEmail);
  }

  @Post('reserve/:ticketId')
  @Auth('admin', 'customer')
  reserve(@Param('ticketId') ticketId: string, @GetUser('userEmail') userEmail: string) {
    return this.ticketsService.reserve(ticketId, userEmail);
  }

  @Post('purchase/:ticketId')
  @Auth('admin', 'customer')
  purchase(@Param('ticketId') ticketId: string, @GetUser('userEmail') userEmail: string) {
    return this.ticketsService.purchase(ticketId, userEmail);
  }

  @Delete('cancel/:ticketId')
  @Auth('admin', 'customer')
  cancelReservation(@Param('ticketId') ticketId: string, @GetUser('userEmail') userEmail: string) {
    return this.ticketsService.cancelReservation(ticketId, userEmail);
  }
}