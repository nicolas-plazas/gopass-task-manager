import { ITaskRepository } from '../../repositories/ITaskRepository';
import { IProjectRepository } from '../../repositories/IProjectRepository';
import { TaskNotFoundError, ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface DeleteTaskInput {
  taskId: string;
  userId: string;
}

export class DeleteTaskUseCase {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly projectRepo: IProjectRepository,
  ) {}

  async execute(input: DeleteTaskInput): Promise<void> {
    const task = await this.taskRepo.findById(input.taskId);
    if (!task) throw new TaskNotFoundError();

    const project = await this.projectRepo.findById(task.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    await this.taskRepo.delete(input.taskId);
  }
}
