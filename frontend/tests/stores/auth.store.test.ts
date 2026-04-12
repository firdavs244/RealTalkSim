import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest';
import { useAuthStore } from '@/stores/auth.store';
import { server } from '../mocks/server';
import { mockUser } from '../mocks/data';

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  useAuthStore.setState({
    user: null,
    token: null,
    isLoading: false,
    isInitialized: false,
    error: null,
  });
  localStorage.clear();
});
afterAll(() => server.close());

describe('auth.store', () => {
  it('initializes with no token', async () => {
    await useAuthStore.getState().initialize();
    const state = useAuthStore.getState();
    expect(state.isInitialized).toBe(true);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('initializes with existing token and fetches user', async () => {
    localStorage.setItem('realtalk_token', 'mock-token');
    await useAuthStore.getState().initialize();
    const state = useAuthStore.getState();
    expect(state.isInitialized).toBe(true);
    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe('mock-token');
  });

  it('logs in successfully', async () => {
    await useAuthStore.getState().login({ email: 'test@example.com', password: 'password123' });
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe('mock-token-123');
    expect(state.error).toBeNull();
    expect(localStorage.getItem('realtalk_token')).toBe('mock-token-123');
  });

  it('registers successfully', async () => {
    await useAuthStore.getState().register({
      email: 'new@example.com',
      password: 'password123',
      full_name: 'New User',
      preferred_level: 'A2',
    });
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe('mock-token-456');
  });

  it('logs out and clears state', async () => {
    await useAuthStore.getState().login({ email: 'test@example.com', password: 'password123' });
    useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(localStorage.getItem('realtalk_token')).toBeNull();
  });

  it('clears error', () => {
    useAuthStore.setState({ error: 'some error' });
    useAuthStore.getState().clearError();
    expect(useAuthStore.getState().error).toBeNull();
  });
});
