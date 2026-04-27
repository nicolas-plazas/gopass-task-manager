import { z } from 'zod';

export const CreateProjectDto = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(100, 'Name must be at most 100 characters'),
  description: z.string().max(500, 'Description must be at most 500 characters').nullable().optional(),
});

export const UpdateProjectDto = z
  .object({
    name: z.string().min(3, 'Name must be at least 3 characters').max(100).optional(),
    description: z.string().max(500).nullable().optional(),
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: 'At least one field (name or description) must be provided',
    path: ['name'],
  });

export type CreateProjectDtoType = z.infer<typeof CreateProjectDto>;
export type UpdateProjectDtoType = z.infer<typeof UpdateProjectDto>;
