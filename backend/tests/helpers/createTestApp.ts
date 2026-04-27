import { PrismaClient } from '@prisma/client';
import { Application } from 'express';

import { UserRepository } from '../../src/infrastructure/database/repositories/UserRepository';
import { ProjectRepository } from '../../src/infrastructure/database/repositories/ProjectRepository';
import { TaskRepository } from '../../src/infrastructure/database/repositories/TaskRepository';
import { BcryptService } from '../../src/infrastructure/auth/BcryptService';
import { JwtService } from '../../src/infrastructure/auth/JwtService';

import { RegisterUserUseCase } from '../../src/domain/use-cases/auth/RegisterUserUseCase';
import { LoginUserUseCase } from '../../src/domain/use-cases/auth/LoginUserUseCase';
import { GetCurrentUserUseCase } from '../../src/domain/use-cases/auth/GetCurrentUserUseCase';

import { CreateProjectUseCase } from '../../src/domain/use-cases/projects/CreateProjectUseCase';
import { GetProjectsUseCase } from '../../src/domain/use-cases/projects/GetProjectsUseCase';
import { GetProjectByIdUseCase } from '../../src/domain/use-cases/projects/GetProjectByIdUseCase';
import { UpdateProjectUseCase } from '../../src/domain/use-cases/projects/UpdateProjectUseCase';
import { DeleteProjectUseCase } from '../../src/domain/use-cases/projects/DeleteProjectUseCase';

import { CreateTaskUseCase } from '../../src/domain/use-cases/tasks/CreateTaskUseCase';
import { GetTasksByProjectUseCase } from '../../src/domain/use-cases/tasks/GetTasksByProjectUseCase';
import { UpdateTaskUseCase } from '../../src/domain/use-cases/tasks/UpdateTaskUseCase';
import { DeleteTaskUseCase } from '../../src/domain/use-cases/tasks/DeleteTaskUseCase';
import { ReorderTaskUseCase } from '../../src/domain/use-cases/tasks/ReorderTaskUseCase';

import { GetDashboardMetricsUseCase } from '../../src/domain/use-cases/dashboard/GetDashboardMetricsUseCase';
import { AuthController } from '../../src/interfaces/http/controllers/AuthController';
import { ProjectsController } from '../../src/interfaces/http/controllers/ProjectsController';
import { TasksController } from '../../src/interfaces/http/controllers/TasksController';
import { DashboardController } from '../../src/interfaces/http/controllers/DashboardController';
import { createAuthRouter } from '../../src/interfaces/http/routes/authRouter';
import { createProjectsRouter } from '../../src/interfaces/http/routes/projectsRouter';
import { createProjectTasksRouter, createTasksRouter } from '../../src/interfaces/http/routes/tasksRouter';
import { createDashboardRouter } from '../../src/interfaces/http/routes/dashboardRouter';
import { createApp } from '../../src/interfaces/app';

export function createTestApp(prisma: PrismaClient): Application {
  const hashService = new BcryptService();
  const tokenService = new JwtService();

  const userRepo = new UserRepository(prisma);
  const projectRepo = new ProjectRepository(prisma);
  const taskRepo = new TaskRepository(prisma);

  const authController = new AuthController(
    new RegisterUserUseCase(userRepo, hashService),
    new LoginUserUseCase(userRepo, hashService, tokenService),
    new GetCurrentUserUseCase(userRepo),
  );

  const projectsController = new ProjectsController(
    new CreateProjectUseCase(projectRepo),
    new GetProjectsUseCase(projectRepo),
    new GetProjectByIdUseCase(projectRepo),
    new UpdateProjectUseCase(projectRepo),
    new DeleteProjectUseCase(projectRepo),
  );

  const tasksController = new TasksController(
    new CreateTaskUseCase(taskRepo, projectRepo),
    new GetTasksByProjectUseCase(taskRepo, projectRepo),
    new UpdateTaskUseCase(taskRepo, projectRepo),
    new DeleteTaskUseCase(taskRepo, projectRepo),
    new ReorderTaskUseCase(taskRepo, projectRepo),
  );

  const dashboardController = new DashboardController(
    new GetDashboardMetricsUseCase(projectRepo, taskRepo),
  );

  return createApp({
    authRouter: createAuthRouter(authController),
    projectsRouter: createProjectsRouter(projectsController),
    projectTasksRouter: createProjectTasksRouter(tasksController),
    tasksRouter: createTasksRouter(tasksController),
    dashboardRouter: createDashboardRouter(dashboardController),
  });
}
