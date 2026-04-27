import { useQuery } from '@tanstack/react-query';
import { tasksService, taskKeys } from '../services';
import type { TaskFilterParams } from '../types';

export const useTasks = (projectId: string, filters?: TaskFilterParams) =>
  useQuery({
    queryKey: taskKeys.list(projectId, filters),
    queryFn: () => tasksService.list(projectId, filters),
    enabled: Boolean(projectId),
  });
