import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { useProjects } from './useProjects';
import { projectsService } from '../services';
import type { Project } from '../types';

vi.mock('../services', () => ({
  projectsService: {
    list: vi.fn(),
    getOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  projectKeys: {
    all: ['projects'],
    lists: () => ['projects', 'list'],
    list: () => ['projects', 'list'],
    details: () => ['projects', 'detail'],
    detail: (id: string) => ['projects', 'detail', id],
  },
}));

const mockProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'Alpha',
    description: 'desc',
    ownerId: 'user-1',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'proj-2',
    name: 'Beta',
    description: null,
    ownerId: 'user-1',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
  },
];

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe('useProjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns data from projectsService.list', async () => {
    vi.mocked(projectsService.list).mockResolvedValueOnce(mockProjects);

    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockProjects);
  });

  it('starts in a loading state', () => {
    vi.mocked(projectsService.list).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('sets isError when the service throws', async () => {
    vi.mocked(projectsService.list).mockRejectedValueOnce(new Error('Fetch failed'));

    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.data).toBeUndefined();
  });

  it('calls projectsService.list exactly once', async () => {
    vi.mocked(projectsService.list).mockResolvedValueOnce(mockProjects);

    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(vi.mocked(projectsService.list)).toHaveBeenCalledOnce();
  });
});
