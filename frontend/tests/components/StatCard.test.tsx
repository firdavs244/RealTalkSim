import { describe, it, expect } from 'vitest';
import { renderWithRouter } from '../utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { Star } from 'lucide-react';
import { screen } from '@testing-library/react';

describe('StatCard', () => {
  it('renders label and value', () => {
    renderWithRouter(
      <StatCard label="Total XP" value="350" icon={Star} iconColor="text-yellow-500" subtext="Keep going!" />,
    );
    expect(screen.getByText('Total XP')).toBeInTheDocument();
    expect(screen.getByText('350')).toBeInTheDocument();
    expect(screen.getByText('Keep going!')).toBeInTheDocument();
  });
});
