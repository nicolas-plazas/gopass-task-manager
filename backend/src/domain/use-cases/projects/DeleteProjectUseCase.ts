import { IProjectRepository } from '../../repositories';
import { ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface DeleteProjectInput {
  projectId: string;
  userId: string;
}

export class DeleteProjectUseCase {
  constructor(private readonly projectRepo: IProjectRepository) {}

  async execute(input: DeleteProjectInput): Promise<void> {
    const project = await this.projectRepo.findById(input.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    // Tasks are removed automatically via ON DELETE CASCADE in the DB
    await this.projectRepo.delete(input.projectId);
  }
}
