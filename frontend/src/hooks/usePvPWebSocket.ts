import { useCallback, useEffect, useRef, useState } from 'react';
import { getStoredToken } from '@/utils/storage';
import { usePvPStore } from '@/stores/pvp.store';
import type { PvPWSMessage, PvPTurnResult } from '@/types/pvp';

const WS_BASE = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000';
const PING_INTERVAL = 25000;

interface UsePvPWebSocketReturn {
  isConnected: boolean;
  sendTurn: (message: string) => void;
  sendForfeit: () => void;
  lastMessage: PvPWSMessage | null;
}

export function usePvPWebSocket(battleId: string | null): UsePvPWebSocketReturn {
  const wsRef = useRef<WebSocket | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<PvPWSMessage | null>(null);

  const addTurnResult = usePvPStore((s) => s.addTurnResult);
  const setBattleEnd = usePvPStore((s) => s.setBattleEnd);
  const setPhase = usePvPStore((s) => s.setPhase);
  const updateBattleStatus = usePvPStore((s) => s.updateBattleStatus);

  const connect = useCallback(() => {
    if (!battleId) return;
    const token = getStoredToken();
    if (!token) return;

    const ws = new WebSocket(`${WS_BASE}/ws/pvp/${battleId}?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      pingRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, PING_INTERVAL);
    };

    ws.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(String(event.data)) as PvPWSMessage;
        setLastMessage(data);

        switch (data.type) {
          case 'connected':
            updateBattleStatus(data as unknown as Record<string, unknown>);
            break;
          case 'opponent_joined':
            setPhase('battle');
            break;
          case 'turn_result':
            addTurnResult(data as unknown as PvPTurnResult);
            break;
          case 'battle_end':
            addTurnResult(data as unknown as PvPTurnResult);
            setBattleEnd((data.winner_id as string) ?? null);
            break;
          case 'opponent_disconnected':
            break;
          case 'error':
            break;
        }
      } catch {
        /* malformed message */
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (pingRef.current) {
        clearInterval(pingRef.current);
        pingRef.current = null;
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [battleId, addTurnResult, setBattleEnd, setPhase, updateBattleStatus]);

  useEffect(() => {
    connect();
    return () => {
      if (pingRef.current) {
        clearInterval(pingRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const sendTurn = useCallback((message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'turn', message }));
    }
  }, []);

  const sendForfeit = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'forfeit' }));
    }
  }, []);

  return { isConnected, sendTurn, sendForfeit, lastMessage };
}
