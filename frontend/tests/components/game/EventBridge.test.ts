import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventBridge } from '@/game/EventBridge';

describe('EventBridge', () => {
  beforeEach(() => {
    EventBridge.clear();
  });

  it('emits and receives events', () => {
    const handler = vi.fn();
    EventBridge.on('npc:interact', handler);
    EventBridge.emit('npc:interact', { npcId: 'test' });
    expect(handler).toHaveBeenCalledWith({ npcId: 'test' });
  });

  it('removes listener with off()', () => {
    const handler = vi.fn();
    EventBridge.on('npc:interact', handler);
    EventBridge.off('npc:interact', handler);
    EventBridge.emit('npc:interact', { npcId: 'test' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('supports multiple listeners per event', () => {
    const h1 = vi.fn();
    const h2 = vi.fn();
    EventBridge.on('game:pause', h1);
    EventBridge.on('game:pause', h2);
    EventBridge.emit('game:pause');
    expect(h1).toHaveBeenCalled();
    expect(h2).toHaveBeenCalled();
  });

  it('clear() removes all listeners', () => {
    const handler = vi.fn();
    EventBridge.on('npc:interact', handler);
    EventBridge.on('game:pause', handler);
    EventBridge.clear();
    EventBridge.emit('npc:interact', {});
    EventBridge.emit('game:pause');
    expect(handler).not.toHaveBeenCalled();
  });

  it('does not throw when emitting with no listeners', () => {
    expect(() => EventBridge.emit('npc:interact', {})).not.toThrow();
  });
});
