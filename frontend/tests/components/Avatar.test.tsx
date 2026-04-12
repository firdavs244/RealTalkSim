import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { Avatar } from '@/components/ui/Avatar';

describe('Avatar', () => {
  it('renders initials from name', () => {
    renderWithRouter(<Avatar name="John Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders single initial for one-word name', () => {
    renderWithRouter(<Avatar name="Alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('takes up to 2 initials', () => {
    renderWithRouter(<Avatar name="John Michael Doe" />);
    expect(screen.getByText('JM')).toBeInTheDocument();
  });
});
