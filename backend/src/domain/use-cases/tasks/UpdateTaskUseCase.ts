import { Task, TaskStatus, TaskPriority } from '../../entities';
import { ITaskRepository } from '../../repositories/ITaskRepository';
import { IProjectRepository } from '../../repositories/IProjectRepository';
import { TaskNotFoundError, ProjectNotFoundError, ForbiddenError } from '../../errors';

export interface UpdateTaskInput {
  taskId: string;
  userId: string;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}

export class UpdateTaskUseCase {
  constructor(
    private readonly taskRepo: ITaskRepository,
    private readonly projectRepo: IProjectRepository,
  ) {}

  async execute(input: UpdateTaskInput): Promise<Task> {
    const task = await this.taskRepo.findById(input.taskId);
    if (!task) throw new TaskNotFoundError();

    const project = await this.projectRepo.findById(task.projectId);
    if (!project) throw new ProjectNotFoundError();
    if (project.ownerId !== input.userId) throw new ForbiddenError();

    const updateData: {
      title?: string;
      description?: string | null;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string | null;
      dueDate?: Date | null;
    } = {};

    if (input.title !== undefined) updateData.title = input.title.trim();
    if (input.description !== undefined) {
      updateData.description = input.description === null ? null : input.description.trim();
    }
    if (input.status !== undefined) updateData.status = input.status;
    if (input.priority !== undefined) updateData.priority = input.priority;
    if (input.assigneeId !== undefined) updateData.assigneeId = input.assigneeId;
    if (input.dueDate !== undefined) {
      updateData.dueDate = input.dueDate === null ? null : new Date(input.dueDate);
    }

    return this.taskRepo.update(input.taskId, updateData);
  }
}
