import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { Search } from 'lucide-react';

describe('EmptyState', () => {
  it('renders title and description', () => {
    renderWithRouter(
      <EmptyState icon={Search} title="No results" description="Try a different search" />,
    );
    expect(screen.getByText('No results')).toBeInTheDocument();
    expect(screen.getByText('Try a different search')).toBeInTheDocument();
  });

  it('renders action button when provided', () => {
    renderWithRouter(
      <EmptyState
        icon={Search}
        title="Empty"
        description="Nothing here"
        action={{ label: 'Add item', onClick: () => {} }}
      />,
    );
    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument();
  });
});
