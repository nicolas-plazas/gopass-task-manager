import { useQuery } from '@tanstack/react-query';
import { projectsService, projectKeys } from '../services';

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: projectsService.list,
  });
}
