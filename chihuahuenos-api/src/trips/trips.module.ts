import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripsController } from './trips.controller';
import { TripsService } from './trips.service';
import { Trip } from './entities/trip.entity';
import { Ticket } from '../tickets/entities/ticket.entity';
import { AuthModule } from '../auth/auth.module';
import { Route } from 'src/routes/entities/route.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Trip, Ticket, Route]), AuthModule],
  controllers: [TripsController],
  providers: [TripsService],
})
export class TripsModule {}