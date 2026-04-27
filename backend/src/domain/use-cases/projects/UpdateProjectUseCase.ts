import { Project } from '../../entities';
import { IProjectRepository } from '../../repositories';
import { ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface UpdateProjectInput {
  projectId: string;
  userId: string;
  name?: string;
  description?: string | null;
}

export class UpdateProjectUseCase {
  constructor(private readonly projectRepo: IProjectRepository) {}

  async execute(input: UpdateProjectInput): Promise<Project> {
    const project = await this.projectRepo.findById(input.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    const updateData: { name?: string; description?: string | null } = {};
    if (input.name !== undefined) {
      updateData.name = input.name.trim();
    }
    if (input.description !== undefined) {
      updateData.description = input.description === null ? null : input.description.trim();
    }

    return this.projectRepo.update(input.projectId, updateData);
  }
}
