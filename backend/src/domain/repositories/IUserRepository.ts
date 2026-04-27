import { User } from '../entities';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: Omit<User, 'createdAt' | 'updatedAt' | 'toPublicDTO'>): Promise<User>;
  update(id: string, data: Partial<Pick<User, 'name' | 'password'>>): Promise<User>;
  delete(id: string): Promise<void>;
}
