import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { projectsService, projectKeys } from '../services';
import type { CreateProjectPayload, Project } from '../types';

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation<Project, AxiosError<{ message: string }>, CreateProjectPayload>({
    mutationFn: projectsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'metrics'] });
    },
  });
}
