import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { PvPScoreboard } from '@/components/pvp/PvPScoreboard';

describe('PvPScoreboard', () => {
  const defaultProps = {
    player1Name: 'Alice',
    player2Name: 'Bob',
    player1Score: 150,
    player2Score: 120,
    currentTurn: 3,
    maxTurns: 6,
    player1Role: 'Customer',
    player2Role: 'Staff',
    yourPlayer: 'player1' as const,
  };

  it('renders player names', () => {
    renderWithRouter(<PvPScoreboard {...defaultProps} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('renders scores', () => {
    renderWithRouter(<PvPScoreboard {...defaultProps} />);
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
  });

  it('renders turn indicator', () => {
    renderWithRouter(<PvPScoreboard {...defaultProps} />);
    expect(screen.getByText('Turn 3/6')).toBeInTheDocument();
  });

  it('renders roles', () => {
    renderWithRouter(<PvPScoreboard {...defaultProps} />);
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(screen.getByText('Staff')).toBeInTheDocument();
  });

  it('highlights current player', () => {
    renderWithRouter(<PvPScoreboard {...defaultProps} />);
    expect(screen.getByText('You')).toBeInTheDocument();
  });
});
