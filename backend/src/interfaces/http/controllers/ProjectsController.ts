import { Request, Response, NextFunction } from 'express';
import { CreateProjectUseCase } from '../../../domain/use-cases/projects/CreateProjectUseCase';
import { GetProjectsUseCase } from '../../../domain/use-cases/projects/GetProjectsUseCase';
import { GetProjectByIdUseCase } from '../../../domain/use-cases/projects/GetProjectByIdUseCase';
import { UpdateProjectUseCase } from '../../../domain/use-cases/projects/UpdateProjectUseCase';
import { DeleteProjectUseCase } from '../../../domain/use-cases/projects/DeleteProjectUseCase';

export class ProjectsController {
  constructor(
    private readonly createUseCase: CreateProjectUseCase,
    private readonly getProjectsUseCase: GetProjectsUseCase,
    private readonly getByIdUseCase: GetProjectByIdUseCase,
    private readonly updateUseCase: UpdateProjectUseCase,
    private readonly deleteUseCase: DeleteProjectUseCase,
  ) {}

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projects = await this.getProjectsUseCase.execute({ ownerId: req.userId! });
      res.json({ success: true, data: { projects } });
    } catch (err) {
      next(err);
    }
  }

  async getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const project = await this.getByIdUseCase.execute({
        projectId: req.params.id,
        userId: req.userId!,
      });
      res.json({ success: true, data: { project } });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const project = await this.createUseCase.execute({
        ...req.body,
        ownerId: req.userId!,
      });
      res.status(201).json({ success: true, data: { project } });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const project = await this.updateUseCase.execute({
        ...req.body,
        projectId: req.params.id,
        userId: req.userId!,
      });
      res.json({ success: true, data: { project } });
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await this.deleteUseCase.execute({
        projectId: req.params.id,
        userId: req.userId!,
      });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
