import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { tasksService, taskKeys } from '../services';
import type { TaskFilterParams } from '../types';

interface DeleteTaskVars {
  id: string;
  projectId: string;
  filters?: TaskFilterParams;
}

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<{ message: string }>, DeleteTaskVars>({
    mutationFn: ({ id }) => tasksService.remove(id),
    onSuccess: (_data, { projectId, filters }) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      queryClient.invalidateQueries({ queryKey: ['projects', 'detail', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'metrics'] });
    },
  });
};
