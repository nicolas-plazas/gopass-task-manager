import { apiClient } from '@shared/services/apiClient';
import type { Task, CreateTaskPayload, UpdateTaskPayload, TaskFilterParams } from '../types';
import type { ITasksService } from './ITasksService';

type ApiEnvelope<T> = { success: boolean; data: T };

// ── Query key factory ────────────────────────────────────────────────────────
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (projectId: string, filters?: TaskFilterParams) =>
    [...taskKeys.lists(), projectId, filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

// ── Service ──────────────────────────────────────────────────────────────────
export const tasksService: ITasksService = {
  list: async (projectId: string, filters?: TaskFilterParams): Promise<Task[]> => {
    const params: Record<string, string> = {};
    if (filters?.status) params['status'] = filters.status;
    if (filters?.priority) params['priority'] = filters.priority;

    const { data } = await apiClient.get<ApiEnvelope<{ tasks: Task[] }>>(
      `/projects/${projectId}/tasks`,
      { params },
    );
    return data.data.tasks;
  },

  create: async (projectId: string, payload: CreateTaskPayload): Promise<Task> => {
    const { data } = await apiClient.post<ApiEnvelope<{ task: Task }>>(
      `/projects/${projectId}/tasks`,
      payload,
    );
    return data.data.task;
  },

  update: async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
    const { data } = await apiClient.patch<ApiEnvelope<{ task: Task }>>(
      `/tasks/${id}`,
      payload,
    );
    return data.data.task;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },
};
