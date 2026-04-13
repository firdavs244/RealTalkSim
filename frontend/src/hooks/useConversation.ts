import { useState, useCallback } from 'react';
import { useGameStore } from '@/stores/game.store';
import { useTimer } from './useTimer';
import type { GamePhase, StartConversationResponse, TurnResultResponse, SessionSummaryResponse } from '@/types/conversation';

interface ConversationHook {
  // From store
  gamePhase: GamePhase;
  session: StartConversationResponse | null;
  currentTurn: TurnResultResponse | null;
  turnHistory: TurnResultResponse[];
  summary: SessionSummaryResponse | null;
  npcMood: string;
  comboCount: number;
  isLoading: boolean;
  error: string | null;

  // Derived
  currentNPCMessage: string;
  currentRequiredWords: string[];
  currentHints: { level1: string; level2: string; level3: string; uzbek: string };
  turnNumber: number;
  maxTurns: number;
  isFinalTurn: boolean;
  scenarioTitle: string;
  npcName: string;
  npcRole: string;
  situationDescription: string;

  // Hint tracking
  hintLevelUsed: number;
  translationUsed: boolean;
  revealHint: (level: 1 | 2 | 3) => void;
  markTranslationUsed: () => void;

  // Timer
  responseSeconds: number;
  startTimer: () => void;

  // Actions
  startSession: (environment: string, difficulty: string) => Promise<void>;
  submitText: (text: string) => Promise<void>;
  submitSpeech: (transcript: string) => Promise<void>;
  setPhase: (phase: GamePhase) => void;
  resetGame: () => void;
  loadSummary: () => Promise<void>;
}

export function useConversation(): ConversationHook {
  const store = useGameStore();
  const timer = useTimer();

  const [hintLevelUsed, setHintLevelUsed] = useState(0);
  const [translationUsed, setTranslationUsed] = useState(false);

  const session = store.session;
  const lastTurn = store.currentTurn;

  // Current NPC message: either the last turn's npc_next_message or the opening line
  const currentNPCMessage = lastTurn?.npc_next_message ?? session?.npc_opening_line ?? '';

  const currentRequiredWords = session?.required_words ?? [];
  const currentHints = {
    level1: session?.hint_level_1 ?? '',
    level2: session?.hint_level_2 ?? '',
    level3: session?.hint_level_3 ?? '',
    uzbek: session?.hint_uzbek ?? '',
  };

  const turnNumber = lastTurn ? lastTurn.turn_number + 1 : 1;
  const maxTurns = session?.max_turns ?? 3;
  const isFinalTurn = turnNumber >= maxTurns;

  const revealHint = useCallback((level: 1 | 2 | 3) => {
    setHintLevelUsed((prev) => Math.max(prev, level));
  }, []);

  const markTranslationUsed = useCallback(() => {
    setTranslationUsed(true);
  }, []);

  const startSession = useCallback(
    async (environment: string, difficulty: string) => {
      await store.startConversation(environment, difficulty);
    },
    [store],
  );

  const submitText = useCallback(
    async (text: string) => {
      const elapsed = timer.stop();
      await store.submitResponse(text, 'write', hintLevelUsed, translationUsed, elapsed);
      setHintLevelUsed(0);
      setTranslationUsed(false);
      timer.reset();
    },
    [store, timer, hintLevelUsed, translationUsed],
  );

  const submitSpeech = useCallback(
    async (transcript: string) => {
      const elapsed = timer.stop();
      await store.submitResponse(transcript, 'speak', hintLevelUsed, translationUsed, elapsed);
      setHintLevelUsed(0);
      setTranslationUsed(false);
      timer.reset();
    },
    [store, timer, hintLevelUsed, translationUsed],
  );

  return {
    gamePhase: store.gamePhase,
    session: store.session,
    currentTurn: store.currentTurn,
    turnHistory: store.turnHistory,
    summary: store.summary,
    npcMood: store.npcMood,
    comboCount: store.comboCount,
    isLoading: store.isLoading,
    error: store.error,

    currentNPCMessage,
    currentRequiredWords,
    currentHints,
    turnNumber,
    maxTurns,
    isFinalTurn,
    scenarioTitle: session?.situation_title ?? '',
    npcName: session?.npc_name ?? '',
    npcRole: session?.npc_role ?? '',
    situationDescription: session?.situation_description ?? '',

    hintLevelUsed,
    translationUsed,
    revealHint,
    markTranslationUsed,

    responseSeconds: timer.seconds,
    startTimer: timer.start,

    startSession,
    submitText,
    submitSpeech,
    setPhase: store.setPhase,
    resetGame: store.resetGame,
    loadSummary: store.loadSummary,
  };
}
