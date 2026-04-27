import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { useDashboardMetrics } from './useDashboardMetrics';
import { dashboardService } from '../services';
import type { DashboardMetrics } from '../types';

vi.mock('../services', () => ({
  dashboardService: {
    getDashboardMetrics: vi.fn(),
  },
}));

const mockMetrics: DashboardMetrics = {
  totalProjects: 3,
  totalTasks: 12,
  completionRate: 25,
  totalCancelledTasks: 0,
  tasksByStatus: { TODO: 5, IN_PROGRESS: 4, DONE: 3, CANCELLED: 0 },
  tasksByPriority: { LOW: 4, MEDIUM: 5, HIGH: 3, URGENT: 0 },
  recentProjects: [
    { id: 'proj-1', name: 'Alpha', taskCount: 6, completionRate: 50 },
  ],
  overdueTasks: [
    {
      id: 'task-1',
      title: 'Late task',
      dueDate: '2024-01-01T00:00:00.000Z',
      projectId: 'proj-1',
      projectName: 'Alpha',
    },
  ],
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe('useDashboardMetrics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts in a loading state', () => {
    vi.mocked(dashboardService.getDashboardMetrics).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useDashboardMetrics(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('returns metrics data on success', async () => {
    vi.mocked(dashboardService.getDashboardMetrics).mockResolvedValueOnce(mockMetrics);

    const { result } = renderHook(() => useDashboardMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockMetrics);
  });

  it('sets isError when the service throws', async () => {
    vi.mocked(dashboardService.getDashboardMetrics).mockRejectedValueOnce(
      new Error('Network error'),
    );

    const { result } = renderHook(() => useDashboardMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.data).toBeUndefined();
  });
});
