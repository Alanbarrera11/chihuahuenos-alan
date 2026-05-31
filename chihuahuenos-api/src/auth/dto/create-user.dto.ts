import { IsEmail, IsString, MinLength, IsArray, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'usuario@email.com' })
  @IsEmail()
   declare userEmail: string;

  @ApiProperty({ example: 'MiPassword123', minLength: 8 })
  @IsString()
  @MinLength(8)
  declare userPassword: string;

  @ApiProperty({ example: ['customer'], required: false })
  @IsArray()
  @IsIn(['admin', 'customer'], { each: true })
  @IsOptional()
  declare userRoles?: string[];
}
