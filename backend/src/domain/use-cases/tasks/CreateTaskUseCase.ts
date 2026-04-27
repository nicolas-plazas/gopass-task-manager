import { randomUUID } from 'crypto';
import { Task, TaskStatus, TaskPriority } from '../../entities';
import { ITaskRepository } from '../../repositories/ITaskRepository';
import { IProjectRepository } from '../../repositories/IProjectRepository';
import { ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId: string;
  assigneeId?: string | null;
  dueDate?: string | null;
  userId: string;
}

export class CreateTaskUseCase {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly projectRepo: IProjectRepository,
  ) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    const project = await this.projectRepo.findById(input.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    return this.taskRepo.create({
      id: randomUUID(),
      title: input.title.trim(),
      description: input.description?.trim() ?? null,
      status: input.status ?? 'TODO',
      priority: input.priority ?? 'MEDIUM',
      projectId: input.projectId,
      assigneeId: input.assigneeId ?? null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    });
  }
}
