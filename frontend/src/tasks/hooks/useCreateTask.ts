import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { tasksService, taskKeys } from '../services';
import type { Task, CreateTaskPayload, TaskFilterParams } from '../types';

interface CreateTaskVars {
  projectId: string;
  payload: CreateTaskPayload;
  filters?: TaskFilterParams;
}

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation<Task, AxiosError<{ message: string }>, CreateTaskVars>({
    mutationFn: ({ projectId, payload }) => tasksService.create(projectId, payload),
    onSuccess: (_data, { projectId, filters }) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      queryClient.invalidateQueries({ queryKey: ['projects', 'detail', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'metrics'] });
    },
  });
};
