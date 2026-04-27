import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatsCard } from './StatsCard';

describe('StatsCard', () => {
  it('renders the value and label', () => {
    render(
      <StatsCard value={42} label="Total tasks" accentColor="#6366f1" icon={<span>icon</span>} />,
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Total tasks')).toBeInTheDocument();
  });

  it('renders a string value', () => {
    render(
      <StatsCard value="75%" label="Completadas" icon={<span>icon</span>} />,
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('renders the icon slot', () => {
    render(
      <StatsCard value={1} label="Test" icon={<span data-testid="my-icon">✓</span>} />,
    );

    expect(screen.getByTestId('my-icon')).toBeInTheDocument();
  });
});
