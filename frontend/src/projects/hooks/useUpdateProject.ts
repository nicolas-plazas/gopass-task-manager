import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { projectsService, projectKeys } from '../services';
import type { UpdateProjectPayload, Project } from '../types';

interface UpdateProjectVars {
  id: string;
  payload: UpdateProjectPayload;
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation<Project, AxiosError<{ message: string }>, UpdateProjectVars>({
    mutationFn: ({ id, payload }) => projectsService.update(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(updated.id) });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'metrics'] });
    },
  });
}
