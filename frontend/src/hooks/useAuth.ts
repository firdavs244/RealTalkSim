import { useAuthStore, selectIsAuthenticated, selectIsPremium } from '@/stores/auth.store';

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const error = useAuthStore((s) => s.error);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const isPremium = useAuthStore(selectIsPremium);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const logout = useAuthStore((s) => s.logout);
  const clearError = useAuthStore((s) => s.clearError);

  return {
    user,
    isLoading,
    isInitialized,
    error,
    isAuthenticated,
    isPremium,
    login,
    register,
    logout,
    clearError,
  };
}
