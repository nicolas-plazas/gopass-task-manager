import { IProjectRepository, ProjectWithTasks } from '../../repositories';
import { ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface GetProjectByIdInput {
  projectId: string;
  userId: string;
}

export class GetProjectByIdUseCase {
  constructor(private readonly projectRepo: IProjectRepository) {}

  async execute(input: GetProjectByIdInput): Promise<ProjectWithTasks> {
    const project = await this.projectRepo.findByIdWithTasks(input.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();
    return project;
  }
}
