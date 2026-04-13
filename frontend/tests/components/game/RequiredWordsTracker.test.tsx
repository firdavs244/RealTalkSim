import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../../utils';
import { RequiredWordsTracker } from '@/components/game/RequiredWordsTracker';

describe('RequiredWordsTracker', () => {
  it('renders required words', () => {
    renderWithRouter(
      <RequiredWordsTracker words={['hello', 'meeting']} userInput="" comboCount={0} />,
    );
    expect(screen.getByText('hello')).toBeInTheDocument();
    expect(screen.getByText('meeting')).toBeInTheDocument();
  });

  it('marks matched words', () => {
    renderWithRouter(
      <RequiredWordsTracker words={['hello', 'meeting']} userInput="hello there" comboCount={0} />,
    );
    const hello = screen.getByText(/✓ hello/);
    expect(hello.className).toContain('emerald');
  });

  it('shows combo count when > 0', () => {
    renderWithRouter(
      <RequiredWordsTracker words={['hello']} userInput="" comboCount={3} />,
    );
    expect(screen.getByText(/3/)).toBeInTheDocument();
  });
});
