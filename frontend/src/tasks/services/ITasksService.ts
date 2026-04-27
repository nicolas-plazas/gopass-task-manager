import type { Task, CreateTaskPayload, UpdateTaskPayload, TaskFilterParams } from '../types';

export interface ITasksService {
  list(projectId: string, filters?: TaskFilterParams): Promise<Task[]>;
  create(projectId: string, payload: CreateTaskPayload): Promise<Task>;
  update(id: string, payload: UpdateTaskPayload): Promise<Task>;
  remove(id: string): Promise<void>;
}
