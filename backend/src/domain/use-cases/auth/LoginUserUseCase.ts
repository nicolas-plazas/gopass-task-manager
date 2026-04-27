import { UserPublicDTO } from '../../entities';
import { IUserRepository } from '../../repositories';
import { IHashService } from '../../services/IHashService';
import { ITokenService } from '../../services/ITokenService';
import { InvalidCredentialsError } from '../../errors';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  user: UserPublicDTO;
  token: string;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashService: IHashService,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const email = input.email.toLowerCase().trim();

    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      // Do not reveal whether the email exists
      throw new InvalidCredentialsError();
    }

    const passwordMatch = await this.hashService.compare(input.password, user.password);
    if (!passwordMatch) {
      throw new InvalidCredentialsError();
    }

    const token = this.tokenService.sign({ sub: user.id, email: user.email });

    return { user: user.toPublicDTO(), token };
  }
}
