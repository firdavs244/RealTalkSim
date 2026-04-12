import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../utils';
import { WordCard } from '@/components/vocabulary/WordCard';
import { mockWords } from '../mocks/data';

describe('WordCard', () => {
  const word = mockWords[0]!;

  it('renders word and translation', () => {
    renderWithRouter(<WordCard word={word} />);
    expect(screen.getByText('departure')).toBeInTheDocument();
    expect(screen.getByText("jo'nab bo'lish")).toBeInTheDocument();
  });

  it('renders mastery percentage', () => {
    renderWithRouter(<WordCard word={word} />);
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('renders usage count', () => {
    renderWithRouter(<WordCard word={word} />);
    expect(screen.getByText('Used 10 times')).toBeInTheDocument();
  });
});
