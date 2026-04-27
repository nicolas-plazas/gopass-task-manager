import { Task, TaskStatus, TaskPriority } from '../entities';

export interface TaskMetrics {
	total: number;
	byStatus: Record<TaskStatus, number>;
	byPriority: Record<TaskPriority, number>;
}

export interface TaskFilters {
	status?: TaskStatus;
	priority?: TaskPriority;
}

export interface OverdueTask {
	id: string;
	title: string;
	dueDate: Date;
	projectName: string;
	projectId: string;
}

export interface ITaskRepository {
	findById(id: string): Promise<Task | null>;
	findAllByProject(projectId: string, filters?: TaskFilters): Promise<Task[]>;
	findAllByAssignee(assigneeId: string, filters?: TaskFilters): Promise<Task[]>;
	getMetricsByProject(projectId: string): Promise<TaskMetrics>;
	getGlobalMetrics(userId: string): Promise<TaskMetrics>;
	getOverdueTasks(userId: string): Promise<OverdueTask[]>;
	create(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<Task>;
	update(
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
	): Promise<Task>;
	delete(id: string): Promise<void>;
}
