import { apiClient } from '@shared/services/apiClient';
import type { Project, ProjectWithTasks, CreateProjectPayload, UpdateProjectPayload } from '../types';
import type { IProjectsService } from './IProjectsService';

type ApiEnvelope<T> = { success: boolean; data: T };

// ── Query key factory ────────────────────────────────────────────────────────
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: () => [...projectKeys.lists()] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
};

// ── Service ──────────────────────────────────────────────────────────────────
export const projectsService: IProjectsService = {
  list: async (): Promise<Project[]> => {
    const { data } = await apiClient.get<ApiEnvelope<{ projects: Project[] }>>('/projects');
    return data.data.projects;
  },

  getOne: async (id: string): Promise<ProjectWithTasks> => {
    const { data } = await apiClient.get<ApiEnvelope<{ project: ProjectWithTasks }>>(`/projects/${id}`);
    return data.data.project;
  },

  create: async (payload: CreateProjectPayload): Promise<Project> => {
    const { data } = await apiClient.post<ApiEnvelope<{ project: Project }>>('/projects', payload);
    return data.data.project;
  },

  update: async (id: string, payload: UpdateProjectPayload): Promise<Project> => {
    const { data } = await apiClient.patch<ApiEnvelope<{ project: Project }>>(`/projects/${id}`, payload);
    return data.data.project;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },
};
