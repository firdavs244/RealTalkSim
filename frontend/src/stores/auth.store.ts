import { create } from 'zustand';
import type { User } from '@/types/auth';
import type { LoginRequest, RegisterRequest } from '@/types/auth';
import * as authService from '@/services/auth.service';
import { getStoredToken, setStoredToken, removeStoredToken } from '@/utils/storage';
import { getXPToNextLevel, getXPProgressPercent } from '@/constants/levels';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

interface AuthActions {
  initialize: () => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    const token = getStoredToken();
    if (!token) {
      set({ isInitialized: true });
      return;
    }

    set({ isLoading: true, token });
    try {
      const user = await authService.getMe();
      set({ user, token, isLoading: false, isInitialized: true });
    } catch {
      removeStoredToken();
      set({ user: null, token: null, isLoading: false, isInitialized: true });
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(data);
      setStoredToken(response.access_token);
      set({
        user: response.user,
        token: response.access_token,
        isLoading: false,
        error: null,
      });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Login failed';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(data);
      setStoredToken(response.access_token);
      set({
        user: response.user,
        token: response.access_token,
        isLoading: false,
        error: null,
      });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Registration failed';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: () => {
    removeStoredToken();
    set({ user: null, token: null, error: null });
  },

  updateUser: (partial) => {
    const current = get().user;
    if (current) {
      set({ user: { ...current, ...partial } });
    }
  },

  clearError: () => set({ error: null }),
}));

export function selectIsAuthenticated(state: AuthStore): boolean {
  return state.token !== null;
}

export function selectIsPremium(state: AuthStore): boolean {
  return state.user?.is_premium ?? false;
}

export function selectXPProgress(state: AuthStore): number {
  if (!state.user) return 0;
  return getXPProgressPercent(state.user.xp, state.user.level);
}

export function selectXPToNextLevel(state: AuthStore): number {
  if (!state.user) return 0;
  return getXPToNextLevel(state.user.xp, state.user.level);
}
