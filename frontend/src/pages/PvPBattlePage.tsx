import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { PvPLobby } from '@/components/pvp/PvPLobby';
import { PvPMatchmaking } from '@/components/pvp/PvPMatchmaking';
import { PvPScoreboard } from '@/components/pvp/PvPScoreboard';
import { PvPChatLog } from '@/components/pvp/PvPChatLog';
import { PvPChatInput } from '@/components/pvp/PvPChatInput';
import { PvPResultScreen } from '@/components/pvp/PvPResultScreen';
import { Spinner } from '@/components/ui/Spinner';
import { usePvPStore } from '@/stores/pvp.store';
import { usePvPWebSocket } from '@/hooks/usePvPWebSocket';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/constants/routes';

export function PvPBattlePage(): React.ReactElement {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const {
    phase,
    battleId,
    battleStatus,
    turnResults,
    winnerId,
    isLoading,
    error,
    joinQueue,
    cancelQueue,
    reset,
  } = usePvPStore();

  const { isConnected, sendTurn, sendForfeit } = usePvPWebSocket(
    phase === 'queuing' || phase === 'matched' || phase === 'battle' ? battleId : null,
  );

  const yourPlayer = battleStatus?.your_player ?? ('player1' as const);

  const handlePlayAgain = () => {
    reset();
  };

  const handleGoHome = () => {
    reset();
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <PageContainer title="PvP Battle">
      {error && (
        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-sm text-rose-400">
          {error}
        </div>
      )}

      {phase === 'idle' && (
        <PvPLobby
          onJoinQueue={joinQueue}
          isLoading={isLoading}
          isPremium={user?.is_premium ?? false}
        />
      )}

      {phase === 'queuing' && (
        <PvPMatchmaking isConnected={isConnected} onCancel={cancelQueue} />
      )}

      {(phase === 'matched' || phase === 'battle') && battleStatus && (
        <div className="flex flex-col gap-4 h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)]">
          <PvPScoreboard
            player1Name={user?.full_name ?? 'You'}
            player2Name={battleStatus.opponent_name ?? 'Opponent'}
            player1Score={battleStatus.player1_score}
            player2Score={battleStatus.player2_score}
            currentTurn={battleStatus.current_turn}
            maxTurns={battleStatus.max_turns}
            player1Role={battleStatus.player1_role}
            player2Role={battleStatus.player2_role}
            yourPlayer={yourPlayer}
          />
          <PvPChatLog
            turns={turnResults}
            player1Name={user?.full_name ?? 'You'}
            player2Name={battleStatus.opponent_name ?? 'Opponent'}
            yourPlayer={yourPlayer}
          />
          <PvPChatInput
            onSend={sendTurn}
            onForfeit={sendForfeit}
            disabled={!isConnected || phase !== 'battle'}
          />
        </div>
      )}

      {(phase === 'matched' || phase === 'battle') && !battleStatus && (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Spinner size="lg" className="text-accent-violet" />
        </div>
      )}

      {phase === 'result' && battleStatus && (
        <PvPResultScreen
          winnerId={winnerId}
          player1Score={battleStatus.player1_score}
          player2Score={battleStatus.player2_score}
          player1Name={user?.full_name ?? 'You'}
          player2Name={battleStatus.opponent_name ?? 'Opponent'}
          environment={battleStatus.environment}
          onPlayAgain={handlePlayAgain}
          onGoHome={handleGoHome}
        />
      )}
    </PageContainer>
  );
}
