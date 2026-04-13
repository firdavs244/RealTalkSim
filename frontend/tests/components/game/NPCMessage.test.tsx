import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithRouter } from '../../utils';
import { NPCMessage } from '@/components/game/NPCMessage';

describe('NPCMessage', () => {
  it('renders NPC name', () => {
    renderWithRouter(
      <NPCMessage npcName="Sarah" message="Hello, welcome!" mood="neutral" onTranslate={vi.fn()} />,
    );
    expect(screen.getByText('Sarah')).toBeInTheDocument();
  });

  it('shows translate button', () => {
    renderWithRouter(
      <NPCMessage npcName="Sarah" message="Hello!" mood="neutral" onTranslate={vi.fn()} />,
    );
    expect(screen.getByText(/Translate/i)).toBeInTheDocument();
  });

  it('shows listen button', () => {
    renderWithRouter(
      <NPCMessage npcName="Sarah" message="Hello!" mood="neutral" onTranslate={vi.fn()} />,
    );
    expect(screen.getByText(/Listen/i)).toBeInTheDocument();
  });
});
