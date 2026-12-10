import {
 Controller, Get, Post, Put, Delete,
 Param, Body, HttpCode, HttpStatus,
 UseInterceptors, UseGuards, ParseIntPipe
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
@Controller('users')
@UseInterceptors(TransformInterceptor)
export class UsersController {
 constructor(private readonly usersService: UsersService) {}
 @Get()
 async findAll(): Promise<UserResponseDto[]> {
 return this.usersService.findAll();
 }
 @Get(':id')
 async findOne(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
 return this.usersService.findOne(id);
 }
 @Post()
 @HttpCode(HttpStatus.CREATED)
 async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
 return this.usersService.create(createUserDto);
 }
 @Put(':id')
 async update(
 @Param('id', ParseIntPipe) id: number,
 @Body() updateUserDto: UpdateUserDto,
 ): Promise<UserResponseDto> {
 return this.usersService.update(id, updateUserDto);
 }
 @Delete(':id')
 @HttpCode(HttpStatus.NO_CONTENT)
 async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
 return this.usersService.remove(id);
 }
}