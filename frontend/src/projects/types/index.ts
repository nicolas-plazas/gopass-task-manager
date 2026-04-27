export interface ProjectTask {
	id: string;
	title: string;
	status: 'TODO' | 'IN_PROGRESS' | 'DONE';
	priority: 'LOW' | 'MEDIUM' | 'HIGH';
	dueDate: string | null;
	projectId: string;
	assigneeId: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface Project {
	id: string;
	name: string;
	description: string | null;
	ownerId: string;
	createdAt: string;
	updatedAt: string;
	taskCount?: number;
	completionRate?: number;
}

export interface ProjectWithTasks extends Project {
	tasks: ProjectTask[];
}

export interface CreateProjectPayload {
	name: string;
	description?: string | null;
}

export interface UpdateProjectPayload {
	name?: string;
	description?: string | null;
}
