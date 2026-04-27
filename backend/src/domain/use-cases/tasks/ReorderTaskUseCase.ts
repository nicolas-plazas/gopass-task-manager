import { Task, TaskStatus } from '../../entities';
import { ITaskRepository } from '../../repositories/ITaskRepository';
import { IProjectRepository } from '../../repositories/IProjectRepository';
import { TaskNotFoundError, ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface ReorderTaskInput {
  taskId: string;
  userId: string;
  newStatus: TaskStatus;
}

export class ReorderTaskUseCase {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly projectRepo: IProjectRepository,
  ) {}

  async execute(input: ReorderTaskInput): Promise<Task> {
    const task = await this.taskRepo.findById(input.taskId);
    if (!task) throw new TaskNotFoundError();

    const project = await this.projectRepo.findById(task.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    return this.taskRepo.update(input.taskId, { status: input.newStatus });
  }
}
