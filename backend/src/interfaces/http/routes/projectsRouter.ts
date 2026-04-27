import { Router } from 'express';
import { ProjectsController } from '../controllers/ProjectsController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { CreateProjectDto, UpdateProjectDto } from '../dtos/projects.dto';

export function createProjectsRouter(controller: ProjectsController): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/', (req, res, next) => controller.list(req, res, next));
  router.get('/:id', (req, res, next) => controller.getOne(req, res, next));
  router.post('/', validate(CreateProjectDto), (req, res, next) => controller.create(req, res, next));
  router.patch('/:id', validate(UpdateProjectDto), (req, res, next) => controller.update(req, res, next));
  router.delete('/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}
