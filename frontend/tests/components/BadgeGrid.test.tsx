import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { BadgeGrid } from '@/components/gamification/BadgeGrid';
import type { Badge } from '@/constants/badges';

describe('BadgeGrid', () => {
  const badges: Badge[] = [
    { id: 'first', name: 'First Steps', description: 'First conv', icon: '🎯', requirement: '', earned: true },
    { id: 'streak', name: 'On Fire', description: '3 day streak', icon: '🔥', requirement: '', earned: false },
  ];

  it('renders badge count', () => {
    renderWithRouter(<BadgeGrid badges={badges} />);
    expect(screen.getByText('1/2 earned')).toBeInTheDocument();
  });

  it('renders badge names', () => {
    renderWithRouter(<BadgeGrid badges={badges} />);
    expect(screen.getByText('First Steps')).toBeInTheDocument();
    expect(screen.getByText('On Fire')).toBeInTheDocument();
  });
});
