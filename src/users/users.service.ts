import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception.js';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const candidate = scryptSync(password, salt, 32);
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Admin',
      email: 'admin@example.com',
      password: hashPassword('admin123'),
      role: 'admin',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  private findEntity(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new ResourceNotFoundException('User', id);
    return user;
  }

  private assertEmailAvailable(email: string, ignoreId?: number) {
    const taken = this.users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== ignoreId,
    );
    if (taken) throw new ConflictException(`Email ${email} sudah terdaftar`);
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((u) => this.toResponse(u));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    return this.toResponse(this.findEntity(id));
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    this.assertEmailAvailable(dto.email);
    const user: User = {
      id: this.nextId++,
      name: dto.name,
      email: dto.email,
      password: hashPassword(dto.password),
      role: dto.role ?? 'customer',
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = this.findEntity(id);
    if (dto.email !== undefined) this.assertEmailAvailable(dto.email, id);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.email !== undefined) user.email = dto.email;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.password !== undefined) user.password = hashPassword(dto.password);
    return this.toResponse(user);
  }

  async remove(id: number): Promise<void> {
    const user = this.findEntity(id);
    this.users = this.users.filter((u) => u.id !== user.id);
  }

  /** Login simulasi: token = base64 dari payload JSON (BUKAN JWT sungguhan). */
  async login(dto: LoginDto): Promise<{ accessToken: string; user: UserResponseDto }> {
    const user = this.users.find(
      (u) => u.email.toLowerCase() === dto.email.toLowerCase(),
    );
    if (!user || !verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }
    const payload = {
      sub: user.id,
      role: user.role,
      exp: Date.now() + 60 * 60 * 1000,
    };
    const accessToken = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return { accessToken, user: this.toResponse(user) };
  }
}
