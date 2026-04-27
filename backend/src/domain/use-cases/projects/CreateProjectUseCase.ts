import { randomUUID } from 'crypto';
import { Project } from '../../entities';
import { IProjectRepository } from '../../repositories';

export interface CreateProjectInput {
  name: string;
  description?: string | null;
  ownerId: string;
}

export class CreateProjectUseCase {
  constructor(private readonly projectRepo: IProjectRepository) {}

  async execute(input: CreateProjectInput): Promise<Project> {
    return this.projectRepo.create({
      id: randomUUID(),
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
      ownerId: input.ownerId,
    });
  }
}
