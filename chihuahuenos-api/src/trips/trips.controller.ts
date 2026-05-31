import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('Trips')
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  @Auth('admin')
  create(@Body() createTripDto: CreateTripDto) {
    return this.tripsService.create(createTripDto);
  }

  @Get()
  @Auth('admin', 'customer')
  findAll() {
    return this.tripsService.findAll();
  }

  @Get('route/:routeId')
  @Auth('admin', 'customer')
  findByRoute(@Param('routeId', ParseIntPipe) routeId: number) {
    return this.tripsService.findByRoute(routeId);
  }

  @Get(':id')
  @Auth('admin', 'customer')
  findOne(@Param('id') id: string) {
    return this.tripsService.findOne(id);
  }

  @Patch(':id')
  @Auth('admin')
  update(@Param('id') id: string, @Body() updateTripDto: UpdateTripDto) {
    return this.tripsService.update(id, updateTripDto);
  }

  @Delete(':id')
  @Auth('admin')
  remove(@Param('id') id: string) {
    return this.tripsService.remove(id);
  }
}