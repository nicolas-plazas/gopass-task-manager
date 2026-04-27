import { UserPublicDTO } from '../../entities';
import { IUserRepository } from '../../repositories';
import { UserNotFoundError } from '../../errors';

export class GetCurrentUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(userId: string): Promise<UserPublicDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }
    return user.toPublicDTO();
  }
}
