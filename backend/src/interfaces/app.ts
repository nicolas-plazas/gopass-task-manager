import express, { Application, Router } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from '../infrastructure/config/env';
import { errorHandler } from './http/middlewares/errorHandler';
import { swaggerDocument } from './http/swagger';

export interface AppDeps {
  authRouter: Router;
  projectsRouter: Router;
  projectTasksRouter: Router;
  tasksRouter: Router;
  dashboardRouter: Router;
}

export function createApp({
  authRouter,
  projectsRouter,
  projectTasksRouter,
  tasksRouter,
  dashboardRouter,
}: AppDeps): Application {
  const app = express();

  // ── Security & logging ──────────────────────────────────────────────────────
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  // ── Body parsing ────────────────────────────────────────────────────────────
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ── Health check ────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) =>
    res.json({ success: true, data: { timestamp: new Date().toISOString() } }),
  );

  // ── Swagger UI ──────────────────────────────────────────────────────────────
  if (env.NODE_ENV !== 'production') {
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  }

  // ── API routes ──────────────────────────────────────────────────────────────
  app.use('/api/auth', authRouter);
  app.use('/api/projects', projectsRouter);
  app.use('/api/projects/:projectId/tasks', projectTasksRouter); // nested tasks
  app.use('/api/tasks', tasksRouter);                            // top-level task ops
  app.use('/api/dashboard', dashboardRouter);

  // ── Error handler (must be last) ────────────────────────────────────────────
  app.use(errorHandler);

  return app;
}
