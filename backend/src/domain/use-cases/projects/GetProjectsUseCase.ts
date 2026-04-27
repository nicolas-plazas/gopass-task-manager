import { IProjectRepository, ProjectListItem } from '../../repositories';

export interface GetProjectsInput {
  ownerId: string;
}

export class GetProjectsUseCase {
  constructor(private readonly projectRepo: IProjectRepository) {}

  async execute(input: GetProjectsInput): Promise<ProjectListItem[]> {
    return this.projectRepo.findByOwnerWithCounts(input.ownerId);
  }
}
