import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithRouter } from '../../utils';
import { InputModeToggle } from '@/components/game/InputModeToggle';

describe('InputModeToggle', () => {
  it('renders both mode buttons', () => {
    renderWithRouter(<InputModeToggle mode="write" onChange={vi.fn()} />);
    expect(screen.getByText(/write|type/i)).toBeInTheDocument();
    expect(screen.getByText(/speak|voice/i)).toBeInTheDocument();
  });

  it('calls onChange when switching mode', () => {
    const onChange = vi.fn();
    renderWithRouter(<InputModeToggle mode="write" onChange={onChange} />);
    const speakBtn = screen.getByText(/speak|voice/i);
    fireEvent.click(speakBtn);
    expect(onChange).toHaveBeenCalledWith('speak');
  });
});
