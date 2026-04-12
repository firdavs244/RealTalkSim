import { describe, it, expect, beforeEach } from 'vitest';
import { usePvPStore } from '@/stores/pvp.store';

describe('pvp.store', () => {
  beforeEach(() => {
    usePvPStore.setState({
      phase: 'idle',
      battleId: null,
      battleStatus: null,
      turnResults: [],
      history: [],
      isLoading: false,
      error: null,
      winnerId: null,
    });
  });

  it('starts with idle phase', () => {
    expect(usePvPStore.getState().phase).toBe('idle');
  });

  it('can set phase', () => {
    usePvPStore.getState().setPhase('battle');
    expect(usePvPStore.getState().phase).toBe('battle');
  });

  it('can reset state', () => {
    usePvPStore.getState().setPhase('battle');
    usePvPStore.getState().reset();
    expect(usePvPStore.getState().phase).toBe('idle');
  });

  it('can add turn results', () => {
    usePvPStore.getState().addTurnResult({
      turn: 1,
      turn_score: 75,
      message: 'Hello there',
      player1_score: 75,
      player2_score: 0,
      current_turn: 2,
      is_final: false,
      player: 'player1',
    });
    expect(usePvPStore.getState().turnResults).toHaveLength(1);
  });

  it('can set battle end', () => {
    usePvPStore.getState().setBattleEnd('user-123');
    expect(usePvPStore.getState().phase).toBe('result');
    expect(usePvPStore.getState().winnerId).toBe('user-123');
  });
});
