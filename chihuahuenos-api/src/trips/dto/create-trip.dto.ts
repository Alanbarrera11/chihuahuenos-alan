import { IsString, IsNumber, IsInt, Min, Max, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTripDto {
  @ApiProperty({ example: '2026-06-15' })
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  departureDate: string;

  @ApiProperty({ example: '08:00' })
  @IsString({ message: 'La hora debe ser un texto' })
  departureTime: string;

  @ApiProperty({ example: 250.00 })
  @IsNumber({}, { message: 'El precio debe ser un número' })
  @Min(50, { message: 'El precio mínimo es $50 MXN' })
  price: number;

  @ApiProperty({ example: 20 })
  @IsInt({ message: 'Los asientos deben ser un número entero' })
  @Min(1, { message: 'Debe haber al menos 1 asiento' })
  @Max(20, { message: 'El máximo de asientos por autobús es 20' })
  totalSeats: number;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'El ID de ruta debe ser un número entero' })
  routeId: number;
}