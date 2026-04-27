import { Project } from '../entities';
import { Task } from '../entities';

export interface ProjectWithTasks extends Project {
  tasks: Task[];
}

export interface RecentProjectSummary {
  id: string;
  name: string;
  taskCount: number;
  completionRate: number;
}

export interface ProjectListItem extends Project {
  taskCount: number;
  completionRate: number;
}

export interface IProjectRepository {
  findById(id: string): Promise<Project | null>;
  findByOwner(ownerId: string): Promise<Project[]>;
  findByOwnerWithCounts(ownerId: string): Promise<ProjectListItem[]>;
  findByIdWithTasks(id: string): Promise<ProjectWithTasks | null>;
  countByOwner(ownerId: string): Promise<number>;
  findRecentByOwnerWithCounts(ownerId: string, limit: number): Promise<RecentProjectSummary[]>;
  create(project: Omit<Project, 'createdAt' | 'updatedAt'>): Promise<Project>;
  update(id: string, data: Partial<Pick<Project, 'name' | 'description'>>): Promise<Project>;
  delete(id: string): Promise<void>;
}
