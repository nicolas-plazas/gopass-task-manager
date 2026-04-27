import { Request, Response, NextFunction } from 'express';
import { CreateTaskUseCase } from '../../../domain/use-cases/tasks/CreateTaskUseCase';
import { GetTasksByProjectUseCase } from '../../../domain/use-cases/tasks/GetTasksByProjectUseCase';
import { UpdateTaskUseCase } from '../../../domain/use-cases/tasks/UpdateTaskUseCase';
import { DeleteTaskUseCase } from '../../../domain/use-cases/tasks/DeleteTaskUseCase';
import { ReorderTaskUseCase } from '../../../domain/use-cases/tasks/ReorderTaskUseCase';
import { TaskFilters } from '../../../domain/repositories/ITaskRepository';

export class TasksController {
  constructor(
    private readonly createUseCase: CreateTaskUseCase,
    private readonly getByProjectUseCase: GetTasksByProjectUseCase,
    private readonly updateUseCase: UpdateTaskUseCase,
    private readonly deleteUseCase: DeleteTaskUseCase,
    private readonly reorderUseCase: ReorderTaskUseCase,
  ) {}

  // GET /api/projects/:projectId/tasks
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tasks = await this.getByProjectUseCase.execute({
        projectId: req.params.projectId,
        userId: req.userId!,
        filters: req.query as TaskFilters,
      });
      res.json({ success: true, data: { tasks } });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/projects/:projectId/tasks
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await this.createUseCase.execute({
        ...req.body,
        projectId: req.params.projectId,
        userId: req.userId!,
      });
      res.status(201).json({ success: true, data: { task } });
    } catch (err) {
      next(err);
    }
  }

  // PATCH /api/tasks/:id
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await this.updateUseCase.execute({
        ...req.body,
        taskId: req.params.id,
        userId: req.userId!,
      });
      res.json({ success: true, data: { task } });
    } catch (err) {
      next(err);
    }
  }

  // PATCH /api/tasks/:id/reorder
  async reorder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await this.reorderUseCase.execute({
        taskId: req.params.id,
        userId: req.userId!,
        newStatus: req.body.status,
      });
      res.json({ success: true, data: { task } });
    } catch (err) {
      next(err);
    }
  }

  // DELETE /api/tasks/:id
  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await this.deleteUseCase.execute({
        taskId: req.params.id,
        userId: req.userId!,
      });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
