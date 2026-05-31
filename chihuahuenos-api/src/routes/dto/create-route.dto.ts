import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRouteDto {
  @ApiProperty({ example: 'Oaxaca - Puebla' })
  @IsString()
  routeName: string;

  @ApiProperty({ example: 'Oaxaca' })
  @IsString()
  origin: string;

  @ApiProperty({ example: 'Puebla' })
  @IsString()
  destination: string;
}