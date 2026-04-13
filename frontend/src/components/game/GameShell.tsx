import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';
import { useConversation } from '@/hooks/useConversation';
import { PhaserGame } from '@/game/PhaserGame';
import { EventBridge } from '@/game/EventBridge';
import { ROUTES } from '@/constants/routes';
import { GameHeader } from './GameHeader';
import { ScenarioBriefing } from './ScenarioBriefing';
import { ConversationPanel } from './ConversationPanel';
import { InteractionHint } from './InteractionHint';
import { TurnFeedback } from './TurnFeedback';
import { SessionSummary } from './SessionSummary';
import { ExitConfirmDialog } from './ExitConfirmDialog';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

interface GameShellProps {
  environment: string;
  difficulty: string;
}

export function GameShell({ environment, difficulty }: GameShellProps): React.ReactElement {
  const navigate = useNavigate();
  const conversation = useConversation();
  const phaserCreated = useRef(false);
  const [showInteractionHint, setShowInteractionHint] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [npcNameHint, setNpcNameHint] = useState('');
  const sessionStartedRef = useRef(false);

  const { gamePhase, setPhase } = conversation;

  // Start session on mount
  useEffect(() => {
    if (!sessionStartedRef.current) {
      sessionStartedRef.current = true;
      void conversation.startSession(environment, difficulty);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [environment, difficulty]);

  // Create Phaser when entering exploring phase
  useEffect(() => {
    if (gamePhase === 'exploring' && !phaserCreated.current) {
      const container = document.getElementById('game-container');
      if (container) {
        PhaserGame.create(container, environment);
        phaserCreated.current = true;
      }
    }
  }, [gamePhase, environment]);

  // Cleanup Phaser on unmount
  useEffect(() => {
    return () => {
      PhaserGame.destroy();
      phaserCreated.current = false;
    };
  }, []);

  // Pause/resume Phaser based on phase
  useEffect(() => {
    if (gamePhase === 'dialog' || gamePhase === 'evaluating' || gamePhase === 'responding') {
      EventBridge.emit('game:pause');
    } else if (gamePhase === 'exploring') {
      EventBridge.emit('game:resume');
    }
  }, [gamePhase]);

  // Sync mood to Phaser
  useEffect(() => {
    if (conversation.npcMood) {
      EventBridge.emit('npc:mood:update', { mood: conversation.npcMood });
    }
  }, [conversation.npcMood]);

  // EventBridge listeners
  const handleNpcInteract = useCallback(
    (data: unknown) => {
      const { npcName } = data as { npcId: string; npcName: string };
      setNpcNameHint(npcName);
      if (gamePhase === 'exploring') {
        setPhase('dialog');
        conversation.startTimer();
      }
    },
    [gamePhase, setPhase, conversation],
  );

  const handleProximityEnter = useCallback((data: unknown) => {
    const { npcId } = data as { npcId: string };
    setShowInteractionHint(true);
    setNpcNameHint(npcId === 'agent' ? 'Sarah' : 'Rustam');
  }, []);

  const handleProximityExit = useCallback(() => {
    setShowInteractionHint(false);
  }, []);

  useEffect(() => {
    EventBridge.on('npc:interact', handleNpcInteract);
    EventBridge.on('npc:proximity:enter', handleProximityEnter);
    EventBridge.on('npc:proximity:exit', handleProximityExit);

    return () => {
      EventBridge.off('npc:interact', handleNpcInteract);
      EventBridge.off('npc:proximity:enter', handleProximityEnter);
      EventBridge.off('npc:proximity:exit', handleProximityExit);
    };
  }, [handleNpcInteract, handleProximityEnter, handleProximityExit]);

  const handleExit = useCallback(() => {
    PhaserGame.destroy();
    phaserCreated.current = false;
    navigate(ROUTES.DASHBOARD);
  }, [navigate]);

  const handleContinue = useCallback(() => {
    setPhase('dialog');
    conversation.startTimer();
  }, [setPhase, conversation]);

  const handleViewResults = useCallback(() => {
    void conversation.loadSummary();
  }, [conversation]);

  const handleTryAgain = useCallback(() => {
    conversation.resetGame();
    sessionStartedRef.current = false;
    void conversation.startSession(environment, difficulty);
  }, [conversation, environment, difficulty]);

  const showCanvas =
    gamePhase === 'exploring' ||
    gamePhase === 'dialog' ||
    gamePhase === 'responding' ||
    gamePhase === 'evaluating' ||
    gamePhase === 'turn_feedback';

  return (
    <>
      <GameHeader
        title={conversation.scenarioTitle}
        npcMood={conversation.npcMood}
        turnNumber={conversation.turnNumber}
        maxTurns={conversation.maxTurns}
        showTurnInfo={gamePhase === 'dialog' || gamePhase === 'responding' || gamePhase === 'evaluating'}
        onBack={() => setShowExitDialog(true)}
      />

      <div className="flex-1 relative overflow-hidden">
        {gamePhase === 'idle' && conversation.isLoading && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Spinner size="lg" className="text-accent-violet" />
            <p className="text-sm text-gray-400">Loading...</p>
          </div>
        )}

        {gamePhase === 'idle' && !conversation.isLoading && conversation.error && (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
            <div className="bg-surface-100/60 backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 max-w-sm w-full text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-rose-500/10 rounded-xl">
                  <AlertTriangle className="h-8 w-8 text-rose-400" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Failed to Start</h3>
              <p className="text-sm text-gray-400 mb-5">{conversation.error}</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => navigate(ROUTES.DASHBOARD)} fullWidth>
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  Back
                </Button>
                <Button onClick={handleTryAgain} fullWidth>
                  <RotateCcw className="w-4 h-4 mr-1.5" />
                  Retry
                </Button>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'briefing' && (
          <ScenarioBriefing
            conversation={conversation}
            onStart={() => setPhase('exploring')}
            onBack={() => navigate(ROUTES.DASHBOARD)}
          />
        )}

        {showCanvas && (
          <div id="game-container" className="w-full h-full" />
        )}

        <AnimatePresence>
          {showInteractionHint && gamePhase === 'exploring' && (
            <InteractionHint npcName={npcNameHint || conversation.npcName} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(gamePhase === 'dialog' || gamePhase === 'responding' || gamePhase === 'evaluating') && (
            <ConversationPanel conversation={conversation} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {gamePhase === 'turn_feedback' && conversation.currentTurn && (
            <TurnFeedback
              turn={conversation.currentTurn}
              isFinalTurn={conversation.currentTurn.is_final_turn}
              npcMood={conversation.npcMood}
              npcName={conversation.npcName}
              onContinue={handleContinue}
              onViewResults={handleViewResults}
            />
          )}
        </AnimatePresence>

        {(gamePhase === 'summary' || gamePhase === 'complete') && (
          <SessionSummary
            conversation={conversation}
            onTryAgain={handleTryAgain}
            onDashboard={() => navigate(ROUTES.DASHBOARD)}
          />
        )}
      </div>

      <ExitConfirmDialog
        isOpen={showExitDialog}
        onClose={() => setShowExitDialog(false)}
        onConfirm={handleExit}
      />
    </>
  );
}
