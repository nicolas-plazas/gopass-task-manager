import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { authMiddleware } from '../middlewares/authMiddleware';

export function createDashboardRouter(controller: DashboardController): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/metrics', (req, res, next) => controller.getMetrics(req, res, next));

  return router;
}
