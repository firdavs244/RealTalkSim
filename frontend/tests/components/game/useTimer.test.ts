import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer } from '@/hooks/useTimer';

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts at 0 seconds', () => {
    const { result } = renderHook(() => useTimer());
    expect(result.current.seconds).toBe(0);
  });

  it('increments seconds after start', () => {
    const { result } = renderHook(() => useTimer());
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.seconds).toBe(3);
  });

  it('stops counting after stop()', () => {
    const { result } = renderHook(() => useTimer());
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(2000));
    let elapsed: number | null = null;
    act(() => { elapsed = result.current.stop(); });
    act(() => vi.advanceTimersByTime(2000));
    expect(elapsed).toBe(2);
    expect(result.current.seconds).toBe(2);
  });

  it('resets to 0', () => {
    const { result } = renderHook(() => useTimer());
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(5000));
    act(() => result.current.reset());
    expect(result.current.seconds).toBe(0);
  });
});
