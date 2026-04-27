import { IProjectRepository } from '../../repositories/IProjectRepository';
import {
	ITaskRepository,
	OverdueTask,
} from '../../repositories/ITaskRepository';
import { RecentProjectSummary } from '../../repositories/IProjectRepository';
import { TaskStatus, TaskPriority } from '../../entities';

export interface DashboardMetrics {
	totalProjects: number;
	totalTasks: number;
	completionRate: number;
	totalCancelledTasks: number;
	tasksByStatus: Record<TaskStatus, number>;
	tasksByPriority: Record<TaskPriority, number>;
	recentProjects: RecentProjectSummary[];
	overdueTasks: OverdueTask[];
}

export class GetDashboardMetricsUseCase {
	constructor(
		private readonly projectRepo: IProjectRepository,
		private readonly taskRepo: ITaskRepository,
	) {}

	async execute(userId: string): Promise<DashboardMetrics> {
		const [totalProjects, taskMetrics, recentProjects, overdueTasks] =
			await Promise.all([
				this.projectRepo.countByOwner(userId),
				this.taskRepo.getGlobalMetrics(userId),
				this.projectRepo.findRecentByOwnerWithCounts(userId, 5),
				this.taskRepo.getOverdueTasks(userId),
			]);

		return {
			totalProjects,
			completionRate:
				taskMetrics.total === 0
					? 0
					: Math.round((taskMetrics.byStatus.DONE / taskMetrics.total) * 100),
			totalCancelledTasks: taskMetrics.byStatus.CANCELLED,
			totalTasks: taskMetrics.total,
			tasksByStatus: taskMetrics.byStatus,
			tasksByPriority: taskMetrics.byPriority,
			recentProjects,
			overdueTasks,
		};
	}
}
