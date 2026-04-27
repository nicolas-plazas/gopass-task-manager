export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export class Task {
	constructor(
		public readonly id: string,
		public readonly title: string,
		public readonly description: string | null,
		public readonly status: TaskStatus,
		public readonly priority: TaskPriority,
		public readonly projectId: string,
		public readonly assigneeId: string | null,
		public readonly dueDate: Date | null,
		public readonly createdAt: Date,
		public readonly updatedAt: Date,
	) {}

	static create(
		props: Omit<Task, 'createdAt' | 'updatedAt'> &
			Partial<Pick<Task, 'createdAt' | 'updatedAt'>>,
	): Task {
		return new Task(
			props.id,
			props.title,
			props.description,
			props.status,
			props.priority,
			props.projectId,
			props.assigneeId,
			props.dueDate,
			props.createdAt ?? new Date(),
			props.updatedAt ?? new Date(),
		);
	}
}
