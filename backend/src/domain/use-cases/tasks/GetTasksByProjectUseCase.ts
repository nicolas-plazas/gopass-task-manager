import { Task } from '../../entities';
import { ITaskRepository, TaskFilters } from '../../repositories/ITaskRepository';
import { IProjectRepository } from '../../repositories/IProjectRepository';
import { ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface GetTasksByProjectInput {
  projectId: string;
  userId: string;
  filters?: TaskFilters;
}

export class GetTasksByProjectUseCase {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly projectRepo: IProjectRepository,
  ) {}

  async execute(input: GetTasksByProjectInput): Promise<Task[]> {
    const project = await this.projectRepo.findById(input.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    return this.taskRepo.findAllByProject(input.projectId, input.filters);
  }
}
