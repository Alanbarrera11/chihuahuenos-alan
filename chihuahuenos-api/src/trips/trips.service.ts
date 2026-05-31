import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trip } from './entities/trip.entity';
import { Ticket, TicketStatus } from '../tickets/entities/ticket.entity';
import { Route } from '../routes/entities/route.entity';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';

@Injectable()
export class TripsService {
  constructor(
    @InjectRepository(Trip)
    private readonly tripRepository: Repository<Trip>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(Route)
    private readonly routeRepository: Repository<Route>,
  ) {}

async create(createTripDto: CreateTripDto): Promise<Trip> {
  const { totalSeats, routeId, departureDate, departureTime, price } = createTripDto;

  // Verificar que la ruta existe
  const route = await this.routeRepository.findOne({ where: { routeId } });
  if (!route) throw new BadRequestException(`No existe una ruta con ID ${routeId}`);

  // Verificar que la fecha no sea pasada
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tripDate = new Date(departureDate);
  if (tripDate < today)
    throw new BadRequestException('No se puede crear un viaje con fecha pasada');

  // Verificar duplicado con QueryBuilder (más confiable que findOne con relaciones)
  const duplicate = await this.tripRepository
    .createQueryBuilder('trip')
    .innerJoin('trip.route', 'route')
    .where('trip.departureDate = :departureDate', { departureDate })
    .andWhere('trip.departureTime = :departureTime', { departureTime })
    .andWhere('route.routeId = :routeId', { routeId })
    .getOne();

  if (duplicate)
    throw new BadRequestException(
      `Ya existe un viaje en la ruta "${route.routeName}" el ${departureDate} a las ${departureTime}`
    );

  const trip = this.tripRepository.create({
    departureDate,
    departureTime,
    price,
    totalSeats,
    availableSeats: totalSeats,
    route: { routeId } as any,
  });

  const savedTrip = await this.tripRepository.save(trip);

  const tickets = Array.from({ length: totalSeats }, (_, i) =>
    this.ticketRepository.create({
      seatNumber: i + 1,
      status: TicketStatus.AVAILABLE,
      trip: { tripId: savedTrip.tripId } as any,
    }),
  );
  await this.ticketRepository.save(tickets);

  return savedTrip;
}
  async findAll(): Promise<any[]> {
    const trips = await this.tripRepository.find();
    return Promise.all(trips.map(async (trip) => {
      const availableSeats = await this.ticketRepository.count({
        where: { trip: { tripId: trip.tripId }, status: TicketStatus.AVAILABLE },
      });
      return { ...trip, availableSeats };
    }));
  }

  async findByRoute(routeId: number): Promise<any[]> {
    const trips = await this.tripRepository.find({ where: { route: { routeId } } });
    return Promise.all(trips.map(async (trip) => {
      const availableSeats = await this.ticketRepository.count({
        where: { trip: { tripId: trip.tripId }, status: TicketStatus.AVAILABLE },
      });
      return { ...trip, availableSeats };
    }));
  }

  async findOne(id: string): Promise<Trip> {
    const trip = await this.tripRepository.findOne({ where: { tripId: id } });
    if (!trip) throw new NotFoundException(`Viaje ${id} no encontrado`);
    return trip;
  }

  async update(id: string, updateTripDto: UpdateTripDto): Promise<Trip> {
    const trip = await this.findOne(id);
    Object.assign(trip, updateTripDto);
    return this.tripRepository.save(trip);
  }

  async remove(id: string): Promise<{ message: string }> {
    const trip = await this.findOne(id);
    await this.tripRepository.remove(trip);
    return { message: 'Viaje eliminado' };
  }
}