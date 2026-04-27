import { PrismaClient } from '@prisma/client';
import { createApp } from './interfaces/app';
import { env } from './infrastructure/config/env';

// ── Infrastructure ─────────────────────────────────────────────────────────
import { UserRepository } from './infrastructure/database/repositories/UserRepository';
import { ProjectRepository } from './infrastructure/database/repositories/ProjectRepository';
import { TaskRepository } from './infrastructure/database/repositories/TaskRepository';
import { BcryptService } from './infrastructure/auth/BcryptService';
import { JwtService } from './infrastructure/auth/JwtService';

// ── Auth use cases ─────────────────────────────────────────────────────────
import { RegisterUserUseCase } from './domain/use-cases/auth/RegisterUserUseCase';
import { LoginUserUseCase } from './domain/use-cases/auth/LoginUserUseCase';
import { GetCurrentUserUseCase } from './domain/use-cases/auth/GetCurrentUserUseCase';

// ── Projects use cases ─────────────────────────────────────────────────────
import { CreateProjectUseCase } from './domain/use-cases/projects/CreateProjectUseCase';
import { GetProjectsUseCase } from './domain/use-cases/projects/GetProjectsUseCase';
import { GetProjectByIdUseCase } from './domain/use-cases/projects/GetProjectByIdUseCase';
import { UpdateProjectUseCase } from './domain/use-cases/projects/UpdateProjectUseCase';
import { DeleteProjectUseCase } from './domain/use-cases/projects/DeleteProjectUseCase';

// ── Tasks use cases ────────────────────────────────────────────────────────
import { CreateTaskUseCase } from './domain/use-cases/tasks/CreateTaskUseCase';
import { GetTasksByProjectUseCase } from './domain/use-cases/tasks/GetTasksByProjectUseCase';
import { UpdateTaskUseCase } from './domain/use-cases/tasks/UpdateTaskUseCase';
import { DeleteTaskUseCase } from './domain/use-cases/tasks/DeleteTaskUseCase';
import { ReorderTaskUseCase } from './domain/use-cases/tasks/ReorderTaskUseCase';

// ── Dashboard use cases ────────────────────────────────────────────────────
import { GetDashboardMetricsUseCase } from './domain/use-cases/dashboard/GetDashboardMetricsUseCase';

// ── Controllers & routers ──────────────────────────────────────────────────
import { AuthController } from './interfaces/http/controllers/AuthController';
import { ProjectsController } from './interfaces/http/controllers/ProjectsController';
import { TasksController } from './interfaces/http/controllers/TasksController';
import { DashboardController } from './interfaces/http/controllers/DashboardController';
import { createAuthRouter } from './interfaces/http/routes/authRouter';
import { createProjectsRouter } from './interfaces/http/routes/projectsRouter';
import {
	createProjectTasksRouter,
	createTasksRouter,
} from './interfaces/http/routes/tasksRouter';
import { createDashboardRouter } from './interfaces/http/routes/dashboardRouter';

async function bootstrap(): Promise<void> {
	const prisma = new PrismaClient();

	try {
		await prisma.$connect();
		console.log('✅  Database connected');
	} catch (err) {
		console.error('❌  Database connection failed:', err);
		process.exit(1);
	}

	// ── Shared services ────────────────────────────────────────────────────────
	const hashService = new BcryptService();
	const tokenService = new JwtService();

	// ── Repositories ───────────────────────────────────────────────────────────
	const userRepo = new UserRepository(prisma);
	const projectRepo = new ProjectRepository(prisma);
	const taskRepo = new TaskRepository(prisma);

	// ── Auth ───────────────────────────────────────────────────────────────────
	const authController = new AuthController(
		new RegisterUserUseCase(userRepo, hashService),
		new LoginUserUseCase(userRepo, hashService, tokenService),
		new GetCurrentUserUseCase(userRepo),
	);

	// ── Projects ───────────────────────────────────────────────────────────────
	const projectsController = new ProjectsController(
		new CreateProjectUseCase(projectRepo),
		new GetProjectsUseCase(projectRepo),
		new GetProjectByIdUseCase(projectRepo),
		new UpdateProjectUseCase(projectRepo),
		new DeleteProjectUseCase(projectRepo),
	);

	// ── Tasks ──────────────────────────────────────────────────────────────────
	const tasksController = new TasksController(
		new CreateTaskUseCase(taskRepo, projectRepo),
		new GetTasksByProjectUseCase(taskRepo, projectRepo),
		new UpdateTaskUseCase(taskRepo, projectRepo),
		new DeleteTaskUseCase(taskRepo, projectRepo),
		new ReorderTaskUseCase(taskRepo, projectRepo),
	);

	// ── Dashboard ──────────────────────────────────────────────────────────────
	const dashboardController = new DashboardController(
		new GetDashboardMetricsUseCase(projectRepo, taskRepo),
	);

	// ── Express app ────────────────────────────────────────────────────────────
	const app = createApp({
		authRouter: createAuthRouter(authController),
		projectsRouter: createProjectsRouter(projectsController),
		projectTasksRouter: createProjectTasksRouter(tasksController),
		tasksRouter: createTasksRouter(tasksController),
		dashboardRouter: createDashboardRouter(dashboardController),
	});

	const server = app.listen(env.PORT, () => {
		console.log(`Server running on http://localhost:${env.PORT}`);
		console.log(`   Environment: ${env.NODE_ENV}`);
	});

	const shutdown = async (): Promise<void> => {
		console.log('\n Shutting down...');
		server.close(async () => {
			await prisma.$disconnect();
			console.log(' Database disconnected');
			process.exit(0);
		});
	};

	process.on('SIGTERM', shutdown);
	process.on('SIGINT', shutdown);
}

bootstrap().catch((err) => {
	console.error(err);
	process.exit(1);
});
