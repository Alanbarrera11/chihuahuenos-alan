import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async signup(createUserDto: CreateUserDto) {
    const { userPassword, ...userData } = createUserDto;

    const existingUser = await this.userRepository.findOne({
      where: { userEmail: userData.userEmail },
    });
    if (existingUser) throw new BadRequestException('El email ya está registrado');

    const user = this.userRepository.create({
      ...userData,
      userPassword: bcrypt.hashSync(userPassword, 10),
    });

    await this.userRepository.save(user);
    const { userPassword: _, ...result } = user;
    return { ...result, token: this.generateToken(user) };
  }

  async login(loginUserDto: LoginUserDto) {
    const { userEmail, userPassword } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { userEmail },
      select: { userId: true, userEmail: true, userPassword: true, userRoles: true },
    });

    if (!user) throw new UnauthorizedException('Credenciales inválidas');
    if (!bcrypt.compareSync(userPassword, user.userPassword))
      throw new UnauthorizedException('Credenciales inválidas');

    const { userPassword: _, ...result } = user;
    return { ...result, token: this.generateToken(user) };
  }

  async getProfile(userEmail: string): Promise<Omit<User, 'userPassword'>> {
    const user = await this.userRepository.findOne({ where: { userEmail } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');
    const { userPassword: _, ...result } = user;
    return result;
  }

  async uploadIdDocument(userEmail: string, filePath: string): Promise<{ idDocumentUrl: string }> {
    const user = await this.userRepository.findOne({ where: { userEmail } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');
    user.idDocumentUrl = filePath;
    await this.userRepository.save(user);
    return { idDocumentUrl: filePath };
  }

  private generateToken(user: User): string {
    const payload: JwtPayload = {
      userEmail: user.userEmail,
      userRoles: user.userRoles,
    };
    return this.jwtService.sign(payload);
  }
}