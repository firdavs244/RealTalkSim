import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { LimitReachedModal } from '@/components/premium/LimitReachedModal';

describe('LimitReachedModal', () => {
  it('renders limit reached message', () => {
    renderWithRouter(
      <LimitReachedModal
        resource="conversations"
        limit={5}
        onClose={() => {}}
        onUpgrade={() => {}}
      />,
    );
    expect(screen.getByText('Daily Limit Reached')).toBeInTheDocument();
  });

  it('shows upgrade button', () => {
    renderWithRouter(
      <LimitReachedModal
        resource="pvp"
        limit={2}
        onClose={() => {}}
        onUpgrade={() => {}}
      />,
    );
    expect(screen.getByText('Upgrade to Premium')).toBeInTheDocument();
  });

  it('shows maybe later option', () => {
    renderWithRouter(
      <LimitReachedModal
        resource="speaking"
        limit={2}
        onClose={() => {}}
        onUpgrade={() => {}}
      />,
    );
    expect(screen.getByText('Maybe later')).toBeInTheDocument();
  });
});
