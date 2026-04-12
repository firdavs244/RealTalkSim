import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { StreakHeatmap } from '@/components/gamification/StreakHeatmap';

describe('StreakHeatmap', () => {
  it('renders streak count', () => {
    renderWithRouter(<StreakHeatmap streakDays={5} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders activity streak heading', () => {
    renderWithRouter(<StreakHeatmap streakDays={3} />);
    expect(screen.getByText('Activity Streak')).toBeInTheDocument();
  });

  it('renders zero streak', () => {
    renderWithRouter(<StreakHeatmap streakDays={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
