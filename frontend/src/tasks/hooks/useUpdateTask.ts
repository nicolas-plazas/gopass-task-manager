import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { tasksService, taskKeys } from '../services';
import type { Task, UpdateTaskPayload, TaskFilterParams } from '../types';

interface UpdateTaskVars {
  id: string;
  projectId: string;
  payload: UpdateTaskPayload;
  filters?: TaskFilterParams;
}

type MutationContext = { previous: Task[] | undefined; queryKey: readonly unknown[] };

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation<Task, AxiosError<{ message: string }>, UpdateTaskVars, MutationContext>({
    mutationFn: ({ id, payload }) => tasksService.update(id, payload),

    onMutate: async ({ id, projectId, payload, filters }): Promise<MutationContext> => {
      const queryKey = taskKeys.list(projectId, filters);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Task[]>(queryKey);

      if (previous) {
        queryClient.setQueryData<Task[]>(queryKey, (old) =>
          (old ?? []).map((t) => (t.id === id ? { ...t, ...payload } : t)),
        );
      }

      return { previous, queryKey };
    },

    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(context.queryKey, context.previous);
      }
    },

    onSettled: (_data, _err, { projectId, filters }) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      queryClient.invalidateQueries({ queryKey: ['projects', 'detail', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'metrics'] });
    },
  });
};
