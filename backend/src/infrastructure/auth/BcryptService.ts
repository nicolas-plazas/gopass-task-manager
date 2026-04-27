import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { IHashService } from '../../domain/services';

export class BcryptService implements IHashService {
  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, env.BCRYPT_ROUNDS);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
