import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { PvPMatchmaking } from '@/components/pvp/PvPMatchmaking';

describe('PvPMatchmaking', () => {
  it('renders searching state', () => {
    renderWithRouter(<PvPMatchmaking isConnected={false} onCancel={() => {}} />);
    expect(screen.getByText('Finding Opponent...')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderWithRouter(<PvPMatchmaking isConnected={false} onCancel={() => {}} />);
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('shows matchmaking in progress text', () => {
    renderWithRouter(<PvPMatchmaking isConnected={true} onCancel={() => {}} />);
    expect(screen.getByText('Matchmaking in progress')).toBeInTheDocument();
  });
});
