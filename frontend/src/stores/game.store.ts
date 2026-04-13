import { create } from 'zustand';
import type { Scenario } from '@/types/scenario';
import type {
  StartConversationResponse,
  TurnResultResponse,
  SessionSummaryResponse,
  GamePhase,
} from '@/types/conversation';
import * as conversationService from '@/services/conversation.service';

interface GameState {
  currentScenario: Scenario | null;
  gamePhase: GamePhase;
  session: StartConversationResponse | null;
  currentTurn: TurnResultResponse | null;
  turnHistory: TurnResultResponse[];
  summary: SessionSummaryResponse | null;
  npcMood: string;
  comboCount: number;
  isLoading: boolean;
  error: string | null;
}

interface GameActions {
  startConversation: (environment: string, difficulty: string) => Promise<void>;
  submitResponse: (
    response: string,
    mode: 'write' | 'speak',
    hintLevel: number,
    translationUsed: boolean,
    responseTime: number | null,
  ) => Promise<void>;
  loadSummary: () => Promise<void>;
  resetGame: () => void;
  setPhase: (phase: GamePhase) => void;
  setScenario: (scenario: Scenario) => void;
}

type GameStore = GameState & GameActions;

const initialState: GameState = {
  currentScenario: null,
  gamePhase: 'idle',
  session: null,
  currentTurn: null,
  turnHistory: [],
  summary: null,
  npcMood: 'neutral',
  comboCount: 0,
  isLoading: false,
  error: null,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  startConversation: async (environment, difficulty) => {
    set({ isLoading: true, error: null, gamePhase: 'briefing' });
    try {
      const session = await conversationService.startConversation({ environment, difficulty });
      set({
        session,
        isLoading: false,
        gamePhase: 'briefing',
        npcMood: 'neutral',
        comboCount: 0,
        turnHistory: [],
      });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to start conversation';
      set({ isLoading: false, error: message, gamePhase: 'idle' });
    }
  },

  submitResponse: async (response, mode, hintLevel, translationUsed, responseTime) => {
    const { session } = get();
    if (!session) return;

    set({ isLoading: true, error: null, gamePhase: 'evaluating' });
    try {
      const result = await conversationService.respondToConversation(session.session_id, {
        user_response: response,
        mode,
        hint_level_used: hintLevel,
        translation_used: translationUsed,
        response_time_seconds: responseTime,
      });
      set((state) => ({
        currentTurn: result,
        turnHistory: [...state.turnHistory, result],
        npcMood: result.npc_mood,
        comboCount: result.combo_count,
        isLoading: false,
        gamePhase: result.is_final_turn ? 'summary' : 'turn_feedback',
      }));
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to submit response';
      set({ isLoading: false, error: message, gamePhase: 'dialog' });
    }
  },

  loadSummary: async () => {
    const { session } = get();
    if (!session) return;

    set({ isLoading: true });
    try {
      const summary = await conversationService.getSessionSummary(session.session_id);
      set({ summary, isLoading: false, gamePhase: 'complete' });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load summary';
      set({ isLoading: false, error: message });
    }
  },

  resetGame: () => set(initialState),

  setPhase: (phase) => set({ gamePhase: phase }),

  setScenario: (scenario) => set({ currentScenario: scenario }),
}));
