import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { KanbanBoard } from './KanbanBoard';
import { tasksService } from '../services';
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

vi.mock('@shared/components/Modal', () => ({
	Modal: ({
		open,
		children,
		title,
	}: {
		open: boolean;
		children: ReactNode;
		title: string;
	}) =>
		open ? (
			<div role='dialog' aria-label={title}>
				{children}
			</div>
		) : null,
}));

vi.mock('@shared/components/Spinner', () => ({
	Spinner: ({ label }: { label?: string }) => (
		<span data-testid='spinner' aria-label={label} />
	),
}));

const mockTasks: Task[] = [
	{
		id: 'task-1',
		title: 'Write tests',
		description: null,
		status: 'TODO',
		priority: 'HIGH',
		dueDate: null,
		projectId: 'proj-1',
		assigneeId: null,
		createdAt: '2024-01-01T00:00:00.000Z',
		updatedAt: '2024-01-01T00:00:00.000Z',
	},
	{
		id: 'task-2',
		title: 'Review PR',
		description: 'Check the changes',
		status: 'IN_PROGRESS',
		priority: 'MEDIUM',
		dueDate: null,
		projectId: 'proj-1',
		assigneeId: null,
		createdAt: '2024-01-02T00:00:00.000Z',
		updatedAt: '2024-01-02T00:00:00.000Z',
	},
	{
		id: 'task-3',
		title: 'Deploy to prod',
		description: null,
		status: 'DONE',
		priority: 'LOW',
		dueDate: null,
		projectId: 'proj-1',
		assigneeId: null,
		createdAt: '2024-01-03T00:00:00.000Z',
		updatedAt: '2024-01-03T00:00:00.000Z',
	},
	{
		id: 'task-4',
		title: 'Cancel task',
		description: null,
		status: 'CANCELLED',
		priority: 'LOW',
		dueDate: null,
		projectId: 'proj-1',
		assigneeId: null,
		createdAt: '2024-01-04T00:00:00.000Z',
		updatedAt: '2024-01-04T00:00:00.000Z',
	},
];

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
	});
	return function Wrapper({ children }: { children: ReactNode }) {
		return (
			<QueryClientProvider client={queryClient}>
				<MemoryRouter>{children}</MemoryRouter>
			</QueryClientProvider>
		);
	};
}

describe('KanbanBoard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders a loading state while fetching', () => {
		vi.mocked(tasksService.list).mockReturnValue(new Promise(() => {}));

		render(<KanbanBoard projectId='proj-1' />, { wrapper: createWrapper() });

		expect(screen.getByLabelText('Loading tasks')).toBeInTheDocument();
	});

	it('renders three kanban columns after data loads', async () => {
		vi.mocked(tasksService.list).mockResolvedValueOnce(mockTasks);

		render(<KanbanBoard projectId='proj-1' />, { wrapper: createWrapper() });

		expect(
			await screen.findByRole('region', { name: 'Por hacer' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'En curso' }),
		).toBeInTheDocument();
		expect(screen.getByRole('region', { name: 'Completado' })).toBeInTheDocument();
	});

	it('places each task in the correct column', async () => {
		vi.mocked(tasksService.list).mockResolvedValueOnce(mockTasks);

		render(<KanbanBoard projectId='proj-1' />, { wrapper: createWrapper() });

		await screen.findByRole('region', { name: 'Por hacer' });

		const todoColumn = screen.getByRole('region', { name: 'Por hacer' });
		const inProgressColumn = screen.getByRole('region', {
			name: 'En curso',
		});
		const doneColumn = screen.getByRole('region', { name: 'Completado' });

		expect(todoColumn).toHaveTextContent('Write tests');
		expect(inProgressColumn).toHaveTextContent('Review PR');
		expect(doneColumn).toHaveTextContent('Deploy to prod');
	});

	it('shows an error message when the request fails', async () => {
		vi.mocked(tasksService.list).mockRejectedValueOnce(
			new Error('Network error'),
		);

		render(<KanbanBoard projectId='proj-1' />, { wrapper: createWrapper() });

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByText(/no se han podido cargar/i)).toBeInTheDocument();
	});
});
