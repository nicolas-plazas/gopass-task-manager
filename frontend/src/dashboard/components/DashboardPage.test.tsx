import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { DashboardPage } from './DashboardPage';
import { dashboardService } from '../services';
import type { DashboardMetrics } from '../types';

vi.mock('recharts', () => ({
	ResponsiveContainer: ({ children }: { children: ReactNode }) => (
		<div data-testid='responsive-container'>{children}</div>
	),
	BarChart: ({ children }: { children: ReactNode }) => (
		<div data-testid='bar-chart'>{children}</div>
	),
	PieChart: ({ children }: { children: ReactNode }) => (
		<div data-testid='pie-chart'>{children}</div>
	),
	Bar: () => null,
	Pie: () => null,
	XAxis: () => null,
	YAxis: () => null,
	Tooltip: () => null,
	Legend: () => null,
	Cell: () => null,
}));

vi.mock('../services', () => ({
	dashboardService: {
		getDashboardMetrics: vi.fn(),
	},
}));

const mockMetrics: DashboardMetrics = {
	totalProjects: 5,
	totalTasks: 20,
	completionRate: 30,
	totalCancelledTasks: 0,
	tasksByStatus: { TODO: 8, IN_PROGRESS: 6, DONE: 6, CANCELLED: 0 },
	tasksByPriority: { LOW: 5, MEDIUM: 10, HIGH: 5, URGENT: 0 },
	recentProjects: [
		{ id: 'proj-1', name: 'Alpha Project', taskCount: 8, completionRate: 75 },
		{ id: 'proj-2', name: 'Beta Project', taskCount: 12, completionRate: 25 },
	],
	overdueTasks: [
		{
			id: 'task-1',
			title: 'Overdue task',
			dueDate: '2024-01-01T00:00:00.000Z',
			projectId: 'proj-1',
			projectName: 'Alpha Project',
		},
	],
};

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return function Wrapper({ children }: { children: ReactNode }) {
		return (
			<QueryClientProvider client={queryClient}>
				<MemoryRouter>{children}</MemoryRouter>
			</QueryClientProvider>
		);
	};
}

describe('DashboardPage', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders a skeleton while loading', () => {
		vi.mocked(dashboardService.getDashboardMetrics).mockReturnValue(
			new Promise(() => {}),
		);

		render(<DashboardPage />, { wrapper: createWrapper() });

		expect(screen.getByLabelText('Loading dashboard')).toBeInTheDocument();
	});

	it('renders all four sections after data loads', async () => {
		vi.mocked(dashboardService.getDashboardMetrics).mockResolvedValueOnce(
			mockMetrics,
		);

		render(<DashboardPage />, { wrapper: createWrapper() });

		await screen.findByRole('region', { name: 'Stats' });

		expect(screen.getByRole('region', { name: 'Stats' })).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'Tareas por estado' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'Tareas por prioridad' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'Proyectos recientes' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'Tareas vencidas' }),
		).toBeInTheDocument();
	});

	it('renders stats cards with correct data', async () => {
		vi.mocked(dashboardService.getDashboardMetrics).mockResolvedValueOnce(
			mockMetrics,
		);

		render(<DashboardPage />, { wrapper: createWrapper() });

		await screen.findByText('5');

		expect(screen.getByText('5')).toBeInTheDocument();
		expect(screen.getByText('20')).toBeInTheDocument();
		expect(screen.getAllByText('Alpha Project').length).toBeGreaterThan(0);
		expect(screen.getByText('Overdue task')).toBeInTheDocument();
	});

	it('shows an error state with retry button on failure', async () => {
		const user = userEvent.setup();
		vi.mocked(dashboardService.getDashboardMetrics)
			.mockRejectedValueOnce(new Error('Network error'))
			.mockResolvedValueOnce(mockMetrics);

		render(<DashboardPage />, { wrapper: createWrapper() });

		expect(await screen.findByRole('alert')).toBeInTheDocument();

		const retryBtn = screen.getByRole('button', { name: /reintentar/i });
		await user.click(retryBtn);

		await waitFor(() =>
			expect(
				vi.mocked(dashboardService.getDashboardMetrics),
			).toHaveBeenCalledTimes(2),
		);
	});
});
