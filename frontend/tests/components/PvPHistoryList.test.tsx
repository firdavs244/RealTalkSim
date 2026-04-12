import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { PvPHistoryList } from '@/components/pvp/PvPHistoryList';

describe('PvPHistoryList', () => {
  it('renders empty state', () => {
    renderWithRouter(<PvPHistoryList battles={[]} />);
    expect(screen.getByText(/no battles yet/i)).toBeInTheDocument();
  });

  it('renders battle entries', () => {
    renderWithRouter(
      <PvPHistoryList
        battles={[
          {
            battle_id: '1',
            opponent_name: 'Alice',
            player_score: 100,
            opponent_score: 80,
            won: true,
            environment: 'office',
            difficulty: 'A2',
            played_at: '2025-01-11T10:00:00Z',
          },
        ]}
      />,
    );
    expect(screen.getByText('vs Alice')).toBeInTheDocument();
    expect(screen.getByText('100 - 80')).toBeInTheDocument();
  });
});
