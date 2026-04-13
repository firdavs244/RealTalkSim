import { useState } from 'react';
import { motion } from 'framer-motion';
import type { useConversation } from '@/hooks/useConversation';
import { NPCMessage } from './NPCMessage';
import { RequiredWordsTracker } from './RequiredWordsTracker';
import { HintPanel } from './HintPanel';
import { InputModeToggle } from './InputModeToggle';
import { ResponseInput } from './ResponseInput';
import { SpeechInput } from './SpeechInput';

interface ConversationPanelProps {
  conversation: ReturnType<typeof useConversation>;
}

export function ConversationPanel({ conversation }: ConversationPanelProps): React.ReactElement {
  const [inputMode, setInputMode] = useState<'write' | 'speak'>('write');
  const [userInput, setUserInput] = useState('');

  const handleSubmitText = async () => {
    if (userInput.trim().length < 3) return;
    await conversation.submitText(userInput.trim());
    setUserInput('');
  };

  const handleSubmitSpeech = async (transcript: string) => {
    await conversation.submitSpeech(transcript);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="absolute top-0 right-0 bottom-0 z-20 w-full sm:w-[420px] flex flex-col shadow-2xl"
      style={{ backgroundColor: 'rgba(15,15,25,0.95)', backdropFilter: 'blur(12px)' }}
    >
      <div className="flex-1 min-h-0 flex flex-col p-4 gap-3">
        {/* NPC message — takes only what it needs */}
        <NPCMessage
          npcName={conversation.npcName}
          message={conversation.currentNPCMessage}
          mood={conversation.npcMood}
          onTranslate={conversation.markTranslationUsed}
        />

        <RequiredWordsTracker
          words={conversation.currentRequiredWords}
          userInput={inputMode === 'write' ? userInput : ''}
          comboCount={conversation.comboCount}
        />

        {/* Inline error feedback from last turn */}
        {conversation.currentTurn?.feedback?.errors && conversation.currentTurn.feedback.errors.length > 0 && (
          <div className="space-y-1">
            {conversation.currentTurn.feedback.errors.map((err: { wrong: string; correct: string; explanation_uz: string; rule_en: string }, i: number) => (
              <div key={i} className="flex items-start gap-2 text-xs bg-red-900/30 border border-red-500/30 rounded px-2 py-1">
                <span className="text-red-400 line-through">{err.wrong}</span>
                <span className="text-emerald-400">→ {err.correct}</span>
                <span className="text-gray-400 italic">{err.explanation_uz}</span>
              </div>
            ))}
          </div>
        )}

        {/* Input row with inline hint button */}
        <div className="flex items-center gap-2">
          <HintPanel
            hints={conversation.currentHints}
            onReveal={conversation.revealHint}
            currentLevel={conversation.hintLevelUsed}
          />

          <InputModeToggle mode={inputMode} onChange={setInputMode} />
        </div>

        {/* Input at the bottom — flex-shrink-0 keeps it visible */}
        <div className="flex-shrink-0">
          {inputMode === 'write' ? (
            <ResponseInput
              value={userInput}
              onChange={setUserInput}
              onSubmit={() => void handleSubmitText()}
              timer={conversation.responseSeconds}
              isLoading={conversation.isLoading}
            />
          ) : (
            <SpeechInput
              onSubmit={(t) => void handleSubmitSpeech(t)}
              isLoading={conversation.isLoading}
              onSwitchToWrite={() => setInputMode('write')}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
