import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus } from './entities/ticket.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TicketsGateway } from './tickets.gateway';

const RESERVATION_MINUTES = 1;

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    private readonly ticketsGateway: TicketsGateway,
  ) {}

  async findByTrip(tripId: string): Promise<Ticket[]> {
    return this.ticketRepository.find({ where: { trip: { tripId } } });
  }

  async findMyTickets(userEmail: string): Promise<Ticket[]> {
    return this.ticketRepository.find({
      where: { purchasedByEmail: userEmail, status: TicketStatus.PURCHASED },
    });
  }

  async reserve(ticketId: string, userEmail: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({ where: { ticketId } });
    if (!ticket) throw new NotFoundException('Boleto no encontrado');

    // Verificar que el usuario no haya comprado ya un boleto para este viaje
    const alreadyPurchased = await this.ticketRepository.findOne({
      where: {
        trip: { tripId: ticket.trip.tripId },
        purchasedByEmail: userEmail,
        status: TicketStatus.PURCHASED,
      },
    });
    if (alreadyPurchased)
      throw new BadRequestException('Ya tienes un boleto comprado para este viaje');

    if (ticket.status === TicketStatus.RESERVED && ticket.reservedAt) {
      const mins = (Date.now() - new Date(ticket.reservedAt).getTime()) / 60000;
      if (mins >= RESERVATION_MINUTES) {
        ticket.status = TicketStatus.AVAILABLE;
        ticket.reservedByEmail = null;
        ticket.reservedAt = null;
      }
    }

    if (ticket.status !== TicketStatus.AVAILABLE)
      throw new BadRequestException('Este asiento no está disponible');

    ticket.status = TicketStatus.RESERVED;
    ticket.reservedAt = new Date();
    ticket.reservedByEmail = userEmail;
    
    this.ticketsGateway.emitSeatUpdate(
    ticket.trip.tripId,
    ticket.ticketId,
    TicketStatus.RESERVED,
);
return this.ticketRepository.save(ticket);
  }

  async purchase(ticketId: string, userEmail: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({ where: { ticketId } });
    if (!ticket) throw new NotFoundException('Boleto no encontrado');

    if (ticket.status !== TicketStatus.RESERVED)
      throw new BadRequestException('Debes reservar el boleto antes de comprarlo');

    if (ticket.reservedByEmail !== userEmail)
      throw new ForbiddenException('Este boleto está reservado por otro usuario');

const mins = ticket.reservedAt
  ? (Date.now() - new Date(ticket.reservedAt).getTime()) / 60000
  : RESERVATION_MINUTES + 1;    if (mins >= RESERVATION_MINUTES)
      throw new BadRequestException('La reservación expiró. Vuelve a seleccionar el asiento');

    ticket.status = TicketStatus.PURCHASED;
    ticket.purchasedByEmail = userEmail;
    ticket.reservedAt = null;
this.ticketsGateway.emitSeatUpdate(
  ticket.trip.tripId,
  ticket.ticketId,
  TicketStatus.PURCHASED,
);
return this.ticketRepository.save(ticket);  }

  async cancelReservation(ticketId: string, userEmail: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({ where: { ticketId } });
    if (!ticket) throw new NotFoundException('Boleto no encontrado');

    if (ticket.status !== TicketStatus.RESERVED)
      throw new BadRequestException('Este boleto no está reservado');

    if (ticket.reservedByEmail !== userEmail)
      throw new ForbiddenException('Solo puedes cancelar tus propias reservaciones');

    ticket.status = TicketStatus.AVAILABLE;
    ticket.reservedByEmail = null;
    ticket.reservedAt = null;
this.ticketsGateway.emitSeatUpdate(
  ticket.trip.tripId,
  ticket.ticketId,
  TicketStatus.AVAILABLE,
);
return this.ticketRepository.save(ticket);  }


@Cron(CronExpression.EVERY_MINUTE)
async releaseExpiredReservations() {
  const expiredTime = new Date(Date.now() - RESERVATION_MINUTES * 60 * 1000);

  const expiredTickets = await this.ticketRepository.find({
    where: { status: TicketStatus.RESERVED },
    relations: {trip: true},
  });

  const toRelease = expiredTickets.filter(
    (t) => t.reservedAt && new Date(t.reservedAt) < expiredTime
  );

  for (const ticket of toRelease) {
    ticket.status = TicketStatus.AVAILABLE;
    ticket.reservedAt = null;
    ticket.reservedByEmail = null;
    await this.ticketRepository.save(ticket);

    this.ticketsGateway.emitSeatUpdate(
      ticket.trip.tripId,
      ticket.ticketId,
      TicketStatus.AVAILABLE,
    );
  }
}}