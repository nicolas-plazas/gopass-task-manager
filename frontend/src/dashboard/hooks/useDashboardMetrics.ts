import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services';

export const useDashboardMetrics = () =>
  useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: dashboardService.getDashboardMetrics,
    staleTime: 60_000,
  });
