import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { useUpdateTask } from './useUpdateTask';
import { tasksService, taskKeys } from '../services';
import type { Task } from '../types';

vi.mock('../services', () => ({
	tasksService: {
		list: vi.fn(),
		create: vi.fn(),
		update: vi.fn(),
		remove: vi.fn(),
	},
	taskKeys: {
		all: ['tasks'],
		lists: () => ['tasks', 'list'],
		list: (projectId: string, filters?: unknown) => [
			'tasks',
			'list',
			projectId,
			filters,
		],
		details: () => ['tasks', 'detail'],
		detail: (id: string) => ['tasks', 'detail', id],
	},
}));

const mockTasks: Task[] = [
	{
		id: 'task-1',
		title: 'Original title',
		description: null,
		status: 'TODO',
		priority: 'MEDIUM',
		dueDate: null,
		projectId: 'proj-1',
		assigneeId: null,
		createdAt: '2024-01-01T00:00:00.000Z',
		updatedAt: '2024-01-01T00:00:00.000Z',
	},
];

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
	});
	return {
		queryClient,
		Wrapper: function Wrapper({ children }: { children: ReactNode }) {
			return createElement(
				QueryClientProvider,
				{ client: queryClient },
				children,
			);
		},
	};
}

describe('useUpdateTask', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('applies an optimistic update before the server responds', async () => {
		const { queryClient, Wrapper } = createWrapper();
		const queryKey = taskKeys.list('proj-1', undefined);

		queryClient.setQueryData(queryKey, mockTasks);

		let resolveUpdate!: (value: Task) => void;
		vi.mocked(tasksService.update).mockReturnValueOnce(
			new Promise<Task>((res) => {
				resolveUpdate = res;
			}),
		);

		const { result } = renderHook(() => useUpdateTask(), { wrapper: Wrapper });

		act(() => {
			result.current.mutate({
				id: 'task-1',
				projectId: 'proj-1',
				payload: { status: 'IN_PROGRESS' },
				filters: undefined,
			});
		});

		await waitFor(() => {
			const cached = queryClient.getQueryData<Task[]>(queryKey);
			expect(cached?.[0].status).toBe('IN_PROGRESS');
		});

		const updated: Task = { ...mockTasks[0], status: 'IN_PROGRESS' };
		resolveUpdate(updated);

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
	});

	it('rolls back the cache when the mutation errors', async () => {
		const { queryClient, Wrapper } = createWrapper();
		const queryKey = taskKeys.list('proj-1', undefined);

		queryClient.setQueryData(queryKey, mockTasks);

		vi.mocked(tasksService.update).mockRejectedValueOnce(
			new Error('Server error'),
		);

		const { result } = renderHook(() => useUpdateTask(), { wrapper: Wrapper });

		act(() => {
			result.current.mutate({
				id: 'task-1',
				projectId: 'proj-1',
				payload: { status: 'DONE' },
				filters: undefined,
			});
		});

		await waitFor(() => expect(result.current.isError).toBe(true));

		const cached = queryClient.getQueryData<Task[]>(queryKey);
		expect(cached?.[0].status).toBe('TODO');
	});
});
