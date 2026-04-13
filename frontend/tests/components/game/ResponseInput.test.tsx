import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithRouter } from '../../utils';
import { ResponseInput } from '@/components/game/ResponseInput';

describe('ResponseInput', () => {
  it('renders textarea and submit button', () => {
    renderWithRouter(
      <ResponseInput value="" onChange={vi.fn()} onSubmit={vi.fn()} timer={0} isLoading={false} />,
    );
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('calls onChange when typing', () => {
    const onChange = vi.fn();
    renderWithRouter(
      <ResponseInput value="" onChange={onChange} onSubmit={vi.fn()} timer={0} isLoading={false} />,
    );
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hello' } });
    expect(onChange).toHaveBeenCalledWith('Hello');
  });

  it('disables submit when value too short', () => {
    renderWithRouter(
      <ResponseInput value="Hi" onChange={vi.fn()} onSubmit={vi.fn()} timer={0} isLoading={false} />,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
  });

  it('shows loading state', () => {
    renderWithRouter(
      <ResponseInput value="Hello there" onChange={vi.fn()} onSubmit={vi.fn()} timer={0} isLoading={true} />,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
  });
});
