import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Trip } from '../../trips/entities/trip.entity';

export enum TicketStatus {
  AVAILABLE = 'available',
  RESERVED = 'reserved',
  PURCHASED = 'purchased',
}

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  declare ticketId: string;

  @Column({ type: 'int' })
  declare seatNumber: number;

  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.AVAILABLE })
  declare status: TicketStatus;

  @Column({ type: 'timestamp', nullable: true })
  declare reservedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  declare reservedByEmail: string | null;

  @Column({ type: 'text', nullable: true })
  declare purchasedByEmail: string | null;

  @ManyToOne(() => Trip, (trip) => trip.tickets, { eager: true, onDelete: 'CASCADE' })
  trip: Trip;
}