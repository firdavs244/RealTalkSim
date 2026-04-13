type EventCallback = (data?: unknown) => void;

const listeners = new Map<string, Set<EventCallback>>();

export const EventBridge = {
  on(event: string, callback: EventCallback): void {
    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }
    listeners.get(event)!.add(callback);
  },

  off(event: string, callback: EventCallback): void {
    listeners.get(event)?.delete(callback);
  },

  emit(event: string, data?: unknown): void {
    listeners.get(event)?.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error(`EventBridge error on "${event}":`, err);
      }
    });
  },

  clear(): void {
    listeners.clear();
  },
};
