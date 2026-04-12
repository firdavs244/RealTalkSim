import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { Badge } from '@/components/ui/Badge';

describe('Badge', () => {
  it('renders text content', () => {
    renderWithRouter(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies success variant', () => {
    renderWithRouter(<Badge variant="success">Mastered</Badge>);
    const el = screen.getByText('Mastered');
    expect(el.className).toContain('emerald');
  });

  it('applies danger variant', () => {
    renderWithRouter(<Badge variant="danger">Error</Badge>);
    const el = screen.getByText('Error');
    expect(el.className).toContain('rose');
  });
});
