import {
	PrismaClient,
	TaskStatus as PrismaStatus,
	TaskPriority as PrismaPriority,
} from '@prisma/client';
import { Task, TaskStatus, TaskPriority } from '../../../domain/entities';
import {
	ITaskRepository,
	TaskFilters,
	TaskMetrics,
	OverdueTask,
} from '../../../domain/repositories';

export class TaskRepository implements ITaskRepository {
	constructor(private readonly prisma: PrismaClient) {}

	private toEntity(r: {
		id: string;
		title: string;
		description: string | null;
		status: PrismaStatus;
		priority: PrismaPriority;
		projectId: string;
		assigneeId: string | null;
		dueDate: Date | null;
		createdAt: Date;
		updatedAt: Date;
	}): Task {
		return new Task(
			r.id,
			r.title,
			r.description,
			r.status as TaskStatus,
			r.priority as TaskPriority,
			r.projectId,
			r.assigneeId,
			r.dueDate,
			r.createdAt,
			r.updatedAt,
		);
	}

	async findById(id: string): Promise<Task | null> {
		const record = await this.prisma.task.findUnique({ where: { id } });
		return record ? this.toEntity(record) : null;
	}

	async findAllByProject(
		projectId: string,
		filters?: TaskFilters,
	): Promise<Task[]> {
		const records = await this.prisma.task.findMany({
			where: { projectId, ...filters },
			orderBy: { createdAt: 'desc' },
		});
		return records.map((r) => this.toEntity(r));
	}

	async findAllByAssignee(
		assigneeId: string,
		filters?: TaskFilters,
	): Promise<Task[]> {
		const records = await this.prisma.task.findMany({
			where: { assigneeId, ...filters },
			orderBy: { createdAt: 'desc' },
		});
		return records.map((r) => this.toEntity(r));
	}

	async getMetricsByProject(projectId: string): Promise<TaskMetrics> {
		const [total, todo, inProgress, done, cancelled, low, medium, high, urgent] =
			await this.prisma.$transaction([
				this.prisma.task.count({ where: { projectId } }),
				this.prisma.task.count({ where: { projectId, status: 'TODO' } }),
				this.prisma.task.count({ where: { projectId, status: 'IN_PROGRESS' } }),
				this.prisma.task.count({ where: { projectId, status: 'DONE' } }),
				this.prisma.task.count({ where: { projectId, status: 'CANCELLED' } }),
				this.prisma.task.count({ where: { projectId, priority: 'LOW' } }),
				this.prisma.task.count({ where: { projectId, priority: 'MEDIUM' } }),
				this.prisma.task.count({ where: { projectId, priority: 'HIGH' } }),
				this.prisma.task.count({ where: { projectId, priority: 'URGENT' } }),
			]);

		return {
			total,
			byStatus: { TODO: todo, IN_PROGRESS: inProgress, DONE: done, CANCELLED: cancelled },
			byPriority: { LOW: low, MEDIUM: medium, HIGH: high, URGENT: urgent },
		};
	}

	async getGlobalMetrics(userId: string): Promise<TaskMetrics> {
		const filter = { project: { ownerId: userId } };
		const [total, todo, inProgress, done, cancelled, low, medium, high, urgent] =
			await this.prisma.$transaction([
				this.prisma.task.count({ where: filter }),
				this.prisma.task.count({ where: { ...filter, status: 'TODO' } }),
				this.prisma.task.count({ where: { ...filter, status: 'IN_PROGRESS' } }),
				this.prisma.task.count({ where: { ...filter, status: 'DONE' } }),
				this.prisma.task.count({ where: { ...filter, status: 'CANCELLED' } }),
				this.prisma.task.count({ where: { ...filter, priority: 'LOW' } }),
				this.prisma.task.count({ where: { ...filter, priority: 'MEDIUM' } }),
				this.prisma.task.count({ where: { ...filter, priority: 'HIGH' } }),
				this.prisma.task.count({ where: { ...filter, priority: 'URGENT' } }),
			]);

		return {
			total,
			byStatus: { TODO: todo, IN_PROGRESS: inProgress, DONE: done, CANCELLED: cancelled },
			byPriority: { LOW: low, MEDIUM: medium, HIGH: high, URGENT: urgent },
		};
	}

	async getOverdueTasks(userId: string): Promise<OverdueTask[]> {
		const startOfToday = new Date();
		startOfToday.setHours(0, 0, 0, 0);

		const records = await this.prisma.task.findMany({
			where: {
				project: { ownerId: userId },
				dueDate: { lt: startOfToday },
				NOT: { status: { in: ['DONE', 'CANCELLED'] } },
			},
			include: { project: { select: { name: true } } },
			orderBy: { dueDate: 'asc' },
		});

		return records.map((r) => ({
			id: r.id,
			title: r.title,
			dueDate: r.dueDate as Date,
			projectName: r.project.name,
			projectId: r.projectId,
		}));
	}

	async create(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<Task> {
		const record = await this.prisma.task.create({
			data: {
				id: task.id,
				title: task.title,
				description: task.description,
				status: task.status as PrismaStatus,
				priority: task.priority as PrismaPriority,
				projectId: task.projectId,
				assigneeId: task.assigneeId,
				dueDate: task.dueDate,
			},
		});
		return this.toEntity(record);
	}

	async update(
		id: string,
		data: Partial<
			Pick<
				Task,
				| 'title'
				| 'description'
				| 'status'
				| 'priority'
				| 'dueDate'
				| 'assigneeId'
			>
		>,
	): Promise<Task> {
		const record = await this.prisma.task.update({ where: { id }, data });
		return this.toEntity(record);
	}

	async delete(id: string): Promise<void> {
		await this.prisma.task.delete({ where: { id } });
	}
}
