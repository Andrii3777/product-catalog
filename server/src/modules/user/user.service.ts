import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async transaction<T>(
    runInTransaction: (manager: EntityManager) => Promise<T>,
  ) {
    return this.userRepository.manager.transaction(runInTransaction);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const { email, name, passwordHash } = createUserDto;
    const existingUser = await this.getUserByEmail(email);
    if (existingUser) {
      throw new BadRequestException('Email is already in use');
    }
    const newUser = this.userRepository.create({
      email,
      name,
      passwordHash,
    });
    return this.userRepository.save(newUser);
  }

  async createUserWithTransaction(
    createUserDto: CreateUserDto,
    manager: EntityManager,
  ): Promise<User> {
    const { email, name, passwordHash } = createUserDto;
    const existingUser = await manager.findOne(User, { where: { email } });
    if (existingUser) {
      throw new BadRequestException('Email is already in use');
    }
    const newUser = manager.create(User, {
      email,
      name,
      passwordHash,
    });
    return manager.save(newUser);
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      select: ['id', 'email', 'name', 'createdAt'],
    });
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'email', 'name', 'createdAt'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getUserByEmail(
    email: string,
    manager?: EntityManager,
  ): Promise<User | null> {
    const repository = manager
      ? manager.getRepository(User)
      : this.userRepository;
    return repository.findOne({ where: { email } });
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.getUserById(id);
    if (updateUserDto.email) {
      const existingUser = await this.getUserByEmail(updateUserDto.email);
      if (existingUser && existingUser.id !== id) {
        throw new BadRequestException('Email is already in use');
      }
    }
    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.userRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }
  }
}
