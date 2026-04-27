import { PrismaClient } from '@prisma/client';
import { User } from '../../../domain/entities';
import { IUserRepository } from '../../../domain/repositories';

export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toEntity(r: {
    id: string;
    email: string;
    password: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return new User(r.id, r.email, r.password, r.name, r.createdAt, r.updatedAt);
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    return record ? this.toEntity(record) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    return record ? this.toEntity(record) : null;
  }

  async create(user: Omit<User, 'createdAt' | 'updatedAt' | 'toPublicDTO'>): Promise<User> {
    const record = await this.prisma.user.create({
      data: { id: user.id, email: user.email, password: user.password, name: user.name },
    });
    return this.toEntity(record);
  }

  async update(id: string, data: Partial<Pick<User, 'name' | 'password'>>): Promise<User> {
    const record = await this.prisma.user.update({ where: { id }, data });
    return this.toEntity(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
