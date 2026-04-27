import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { OverdueTasks } from './OverdueTasks';
import type { DashboardMetrics } from '../types';

const mockTasks: DashboardMetrics['overdueTasks'] = [
  {
    id: 'task-1',
    title: 'Fix critical bug',
    dueDate: '2024-01-01T00:00:00.000Z',
    projectId: 'proj-1',
    projectName: 'Alpha Project',
  },
  {
    id: 'task-2',
    title: 'Deploy hotfix',
    dueDate: '2024-01-02T00:00:00.000Z',
    projectId: 'proj-2',
    projectName: 'Beta Project',
  },
];

describe('OverdueTasks', () => {
  it('renders the list of overdue tasks', () => {
    render(
      <MemoryRouter>
        <OverdueTasks tasks={mockTasks} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Fix critical bug')).toBeInTheDocument();
    expect(screen.getByText('Deploy hotfix')).toBeInTheDocument();
    expect(screen.getByText('Alpha Project')).toBeInTheDocument();
  });

  it('shows a positive message when there are no overdue tasks', () => {
    render(
      <MemoryRouter>
        <OverdueTasks tasks={[]} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByText(/todo al día/i)).toBeInTheDocument();
  });
});
