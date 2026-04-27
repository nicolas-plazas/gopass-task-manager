export interface DashboardMetrics {
	totalProjects: number;
	totalTasks: number;
	completionRate: number;
	totalCancelledTasks: number;
	tasksByStatus: {
		TODO: number;
		IN_PROGRESS: number;
		DONE: number;
		CANCELLED: number;
		[key: string]: number;
	};
	tasksByPriority: {
		LOW: number;
		MEDIUM: number;
		HIGH: number;
		URGENT: number;
	};
	recentProjects: Array<{
		id: string;
		name: string;
		taskCount: number;
		completionRate: number;
	}>;
	overdueTasks: Array<{
		id: string;
		title: string;
		dueDate: string;
		projectId: string;
		projectName: string;
	}>;
}
