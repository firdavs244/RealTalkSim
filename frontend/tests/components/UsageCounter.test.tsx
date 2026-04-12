import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { UsageCounter } from '@/components/premium/UsageCounter';

describe('UsageCounter', () => {
  it('renders usage text', () => {
    renderWithRouter(<UsageCounter used={3} limit={5} label="Conversations" />);
    expect(screen.getByText('3 / 5')).toBeInTheDocument();
    expect(screen.getByText('Conversations')).toBeInTheDocument();
  });

  it('renders unlimited text', () => {
    renderWithRouter(<UsageCounter used={10} limit={999999} label="PvP" />);
    expect(screen.getByText('10 / ∞')).toBeInTheDocument();
  });
});
