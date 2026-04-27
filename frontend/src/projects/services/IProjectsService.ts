import type { Project, ProjectWithTasks, CreateProjectPayload, UpdateProjectPayload } from '../types';

export interface IProjectsService {
  list(): Promise<Project[]>;
  getOne(id: string): Promise<ProjectWithTasks>;
  create(payload: CreateProjectPayload): Promise<Project>;
  update(id: string, payload: UpdateProjectPayload): Promise<Project>;
  remove(id: string): Promise<void>;
}
