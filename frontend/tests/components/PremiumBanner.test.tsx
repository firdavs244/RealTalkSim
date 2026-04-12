import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { PremiumBanner } from '@/components/premium/PremiumBanner';

describe('PremiumBanner', () => {
  it('renders upgrade text', () => {
    renderWithRouter(<PremiumBanner onUpgrade={() => {}} />);
    expect(screen.getByText('Upgrade to Premium')).toBeInTheDocument();
  });

  it('renders compact version', () => {
    renderWithRouter(<PremiumBanner onUpgrade={() => {}} compact />);
    expect(screen.getByText('Go Premium')).toBeInTheDocument();
  });

  it('renders upgrade button', () => {
    renderWithRouter(<PremiumBanner onUpgrade={() => {}} />);
    expect(screen.getByText('Upgrade')).toBeInTheDocument();
  });
});
