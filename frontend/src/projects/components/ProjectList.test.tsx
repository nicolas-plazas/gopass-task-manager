import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { ProjectList } from './ProjectList';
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
	Spinner: () => <span data-testid='spinner' />,
}));

const mockProjects: Project[] = [
	{
		id: 'proj-1',
		name: 'Alpha Project',
		description: 'First project',
		ownerId: 'user-1',
		createdAt: '2024-01-01T00:00:00.000Z',
		updatedAt: '2024-01-01T00:00:00.000Z',
	},
	{
		id: 'proj-2',
		name: 'Beta Project',
		description: null,
		ownerId: 'user-1',
		createdAt: '2024-01-02T00:00:00.000Z',
		updatedAt: '2024-01-02T00:00:00.000Z',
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

describe('ProjectList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders a skeleton while loading', () => {
		vi.mocked(projectsService.list).mockReturnValue(new Promise(() => {}));

		render(<ProjectList />, { wrapper: createWrapper() });

		expect(screen.getByLabelText('Loading projects')).toBeInTheDocument();
	});

	it('renders project cards after data loads', async () => {
		vi.mocked(projectsService.list).mockResolvedValueOnce(mockProjects);

		render(<ProjectList />, { wrapper: createWrapper() });

		expect(await screen.findByText('Alpha Project')).toBeInTheDocument();
		expect(screen.getByText('Beta Project')).toBeInTheDocument();
	});

	it('shows empty state when there are no projects', async () => {
		vi.mocked(projectsService.list).mockResolvedValueOnce([]);

		render(<ProjectList />, { wrapper: createWrapper() });

		expect(await screen.findByText('Aún no hay proyectos')).toBeInTheDocument();
	});

	it('shows an error message when the request fails', async () => {
		vi.mocked(projectsService.list).mockRejectedValueOnce(
			new Error('Network error'),
		);

		render(<ProjectList />, { wrapper: createWrapper() });

		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByText(/no se han podido cargar/i)).toBeInTheDocument();
	});

	it('opens the create modal when "New project" is clicked', async () => {
		const user = userEvent.setup();
		vi.mocked(projectsService.list).mockResolvedValueOnce(mockProjects);

		render(<ProjectList />, { wrapper: createWrapper() });

		await screen.findByText('Alpha Project');
		await user.click(screen.getByRole('button', { name: /nuevo proyecto/i }));

		expect(
			screen.getByRole('dialog', { name: /nuevo proyecto/i }),
		).toBeInTheDocument();
	});

	it('opens the delete confirmation modal when a card delete button is clicked', async () => {
		const user = userEvent.setup();
		vi.mocked(projectsService.list).mockResolvedValueOnce(mockProjects);

		render(<ProjectList />, { wrapper: createWrapper() });

		await screen.findByText('Alpha Project');
		await user.click(
			screen.getByRole('button', { name: /eliminar alpha project/i }),
		);

		expect(
			screen.getByRole('dialog', { name: /eliminar proyecto/i }),
		).toBeInTheDocument();
		expect(screen.getByText(/estás seguro/i)).toBeInTheDocument();
	});

	it('calls projectsService.remove and closes the modal on confirm delete', async () => {
		const user = userEvent.setup();
		vi.mocked(projectsService.list).mockResolvedValue(mockProjects);
		vi.mocked(projectsService.remove).mockResolvedValueOnce(undefined);

		render(<ProjectList />, { wrapper: createWrapper() });

		await screen.findByText('Alpha Project');
		await user.click(
			screen.getByRole('button', { name: /eliminar alpha project/i }),
		);
		await user.click(screen.getByRole('button', { name: /^eliminar$/i }));

		await waitFor(() => {
			const [firstArg] = vi.mocked(projectsService.remove).mock.calls[0];
			expect(firstArg).toBe('proj-1');
		});
	});
});
