import { apiClient } from '@shared/services/apiClient';
import type { DashboardMetrics } from '../types';

type ApiEnvelope<T> = { success: boolean; data: T };

export const dashboardService = {
  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    const { data } = await apiClient.get<ApiEnvelope<DashboardMetrics>>(
      '/dashboard/metrics',
    );
    return data.data;
  },
};
