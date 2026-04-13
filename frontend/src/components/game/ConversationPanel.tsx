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
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="absolute bottom-0 left-0 right-0 z-20 rounded-t-2xl shadow-2xl max-h-[45vh] overflow-y-auto"
      style={{ backgroundColor: 'rgba(15,15,25,0.92)', backdropFilter: 'blur(8px)' }}
    >
      <div className="max-w-2xl mx-auto p-4 space-y-3">
        {/* Chat-like message area */}
        <div className="space-y-2 max-h-[20vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600">
          <NPCMessage
            npcName={conversation.npcName}
            message={conversation.currentNPCMessage}
            mood={conversation.npcMood}
            onTranslate={conversation.markTranslationUsed}
          />
        </div>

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
    </motion.div>
  );
}
