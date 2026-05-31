import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Route } from '../../routes/entities/route.entity';
import { Ticket } from '../../tickets/entities/ticket.entity';

@Entity('trips')
export class Trip {
  @PrimaryGeneratedColumn('uuid')
  declare tripId: string;

  @Column({ type: 'date' })
  declare departureDate: string;

  @Column({ type: 'text' })
  declare departureTime: string;

  @Column({ type: 'float' })
  declare price: number;

  @Column({ type: 'int' })
  declare totalSeats: number;

  @Column({ type: 'int' })
  declare availableSeats: number;

  @ManyToOne(() => Route, (route) => route.trips, { eager: true, onDelete: 'CASCADE' })
  declare route: Route;

  @OneToMany(() => Ticket, (ticket) => ticket.trip)
  tickets: Ticket[];
}