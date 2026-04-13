import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithRouter } from '../../utils';
import { HintPanel } from '@/components/game/HintPanel';

describe('HintPanel', () => {
  const hints = {
    level1: 'Try greeting them',
    level2: 'Say hello and introduce yourself',
    level3: 'Hello, I am here for the meeting',
    uzbek: 'Salom, men uchrashuv uchun keldim',
  };

  it('renders reveal button for level 1', () => {
    renderWithRouter(<HintPanel hints={hints} onReveal={vi.fn()} currentLevel={0} />);
    expect(screen.getByText(/hint/i)).toBeInTheDocument();
  });

  it('shows used count when hints revealed', () => {
    renderWithRouter(<HintPanel hints={hints} onReveal={vi.fn()} currentLevel={1} />);
    expect(screen.getByText(/1/)).toBeInTheDocument();
    expect(screen.getByText(/used/i)).toBeInTheDocument();
  });

  it('renders expandable hint section', () => {
    const onReveal = vi.fn();
    renderWithRouter(<HintPanel hints={hints} onReveal={onReveal} currentLevel={0} />);
    expect(screen.getByText(/Hints/i)).toBeInTheDocument();
  });
});
