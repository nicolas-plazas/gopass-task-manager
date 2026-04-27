import { z } from 'zod';

// Enums must match the Prisma schema exactly
const TaskStatusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']);
const TaskPriorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);

// Accepts YYYY-MM-DD (from <input type="date">) or empty string / null / undefined
const dueDateField = z.preprocess((v) => {
  if (v === undefined) return undefined;
  if (!v || v === '') return null;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
    return `${v}T00:00:00.000Z`;
  }
  return v;
}, z.string().datetime({ message: 'dueDate must be YYYY-MM-DD or ISO datetime' }).nullable().optional());

export const CreateTaskDto = z.object({
	title: z.string().min(1, 'Title is required').max(200),
	description: z.string().max(1000).nullable().optional(),
	status: TaskStatusEnum.default('TODO'),
	priority: TaskPriorityEnum.default('MEDIUM'),
	assigneeId: z
		.string()
		.uuid('assigneeId must be a valid UUID')
		.nullable()
		.optional(),
	dueDate: dueDateField,
});

export const UpdateTaskDto = z
	.object({
		title: z.string().min(1).max(200).optional(),
		description: z.string().max(1000).nullable().optional(),
		status: TaskStatusEnum.optional(),
		priority: TaskPriorityEnum.optional(),
		assigneeId: z.string().uuid().nullable().optional(),
		dueDate: dueDateField,
	})
	.refine((data) => Object.values(data).some((v) => v !== undefined), {
		message: 'At least one field must be provided',
		path: ['title'],
	});

export const ReorderTaskDto = z.object({
	status: TaskStatusEnum,
});

export const GetTasksQueryDto = z.object({
	status: TaskStatusEnum.optional(),
	priority: TaskPriorityEnum.optional(),
});

export type CreateTaskDtoType = z.infer<typeof CreateTaskDto>;
export type UpdateTaskDtoType = z.infer<typeof UpdateTaskDto>;
export type ReorderTaskDtoType = z.infer<typeof ReorderTaskDto>;
export type GetTasksQueryDtoType = z.infer<typeof GetTasksQueryDto>;
