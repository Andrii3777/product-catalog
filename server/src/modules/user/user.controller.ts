import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ResponseDto, formatResponse } from '../../utils/response.util';

@Controller('users')
@UseGuards(AuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async createUser(@Body() createUserDto: CreateUserDto): Promise<ResponseDto> {
    const user = await this.userService.createUser(createUserDto);
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'User created successfully',
      {
        id: user.id,
        email: user.email,
        name: user.name,
        registrationDate: user.registrationDate,
      },
    );
  }

  @Get()
  async getAllUsers(): Promise<ResponseDto> {
    const users = await this.userService.getAllUsers();
    return formatResponse(
      true,
      HttpStatus.OK,
      'Users retrieved successfully',
      users,
    );
  }

  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<ResponseDto> {
    const user = await this.userService.getUserById(id);
    return formatResponse(true, HttpStatus.OK, 'User retrieved successfully', {
      id: user.id,
      email: user.email,
      name: user.name,
      registrationDate: user.registrationDate,
    });
  }

  @Get('email/:email')
  async getUserByEmail(@Param('email') email: string): Promise<ResponseDto> {
    const user = await this.userService.getUserByEmail(email);
    return formatResponse(true, HttpStatus.OK, 'User retrieved successfully', {
      id: user.id,
      email: user.email,
      name: user.name,
      registrationDate: user.registrationDate,
    });
  }

  @Patch(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ResponseDto> {
    const user = await this.userService.updateUser(id, updateUserDto);
    return formatResponse(true, HttpStatus.OK, 'User updated successfully', {
      id: user.id,
      email: user.email,
      name: user.name,
      registrationDate: user.registrationDate,
    });
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string): Promise<ResponseDto> {
    await this.userService.deleteUser(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'User deleted successfully',
      null,
    );
  }
}
