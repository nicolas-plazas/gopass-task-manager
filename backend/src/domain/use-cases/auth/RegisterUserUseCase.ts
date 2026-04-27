import { randomUUID } from 'crypto';
import { UserPublicDTO } from '../../entities';
import { IUserRepository } from '../../repositories';
import { IHashService } from '../../services/IHashService';
import { DomainError, EmailAlreadyExistsError } from '../../errors';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashService: IHashService,
  ) {}

  async execute(input: RegisterInput): Promise<UserPublicDTO> {
    const email = input.email.toLowerCase().trim();
    const name = input.name.trim();
    const { password } = input;

    if (!this.isValidEmail(email)) {
      throw new DomainError('INVALID_EMAIL', 'Invalid email format');
    }

    if (password.length < 8) {
      throw new DomainError('WEAK_PASSWORD', 'Password must be at least 8 characters');
    }

    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      throw new EmailAlreadyExistsError();
    }

    const hashedPassword = await this.hashService.hash(password);

    const user = await this.userRepo.create({
      id: randomUUID(),
      email,
      password: hashedPassword,
      name,
    });

    return user.toPublicDTO();
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
