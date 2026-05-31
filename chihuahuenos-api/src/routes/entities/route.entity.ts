import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Trip } from '../../trips/entities/trip.entity';

@Entity('routes')
export class Route {
  @PrimaryGeneratedColumn()
  declare routeId: number;

  @Column({ type: 'text' })
  declare routeName: string;

  @Column({ type: 'text' })
  declare origin: string;

  @Column({ type: 'text' })
  declare destination: string;

  @Column({ type: 'boolean', default: true })
  declare isActive: boolean;

  @OneToMany(() => Trip, (trip) => trip.route)
  trips: Trip[];
}