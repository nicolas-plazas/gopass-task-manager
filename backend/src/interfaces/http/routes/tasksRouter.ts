import { Router } from 'express';
import { TasksController } from '../controllers/TasksController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { CreateTaskDto, UpdateTaskDto, ReorderTaskDto, GetTasksQueryDto } from '../dtos/tasks.dto';

/**
 * Nested under /api/projects/:projectId/tasks
 * Must be mounted with mergeParams: true so req.params.projectId is available.
 */
export function createProjectTasksRouter(controller: TasksController): Router {
  const router = Router({ mergeParams: true });

  router.use(authMiddleware);

  router.get('/', validate(GetTasksQueryDto, 'query'), (req, res, next) =>
    controller.list(req, res, next),
  );
  router.post('/', validate(CreateTaskDto), (req, res, next) =>
    controller.create(req, res, next),
  );

  return router;
}

/**
 * Top-level /api/tasks/:id
 * PATCH and DELETE operate on a task by its own ID (no projectId in URL).
 */
export function createTasksRouter(controller: TasksController): Router {
  const router = Router();

  router.use(authMiddleware);

  router.patch('/:id', validate(UpdateTaskDto), (req, res, next) =>
    controller.update(req, res, next),
  );
  router.patch('/:id/reorder', validate(ReorderTaskDto), (req, res, next) =>
    controller.reorder(req, res, next),
  );
  router.delete('/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}
