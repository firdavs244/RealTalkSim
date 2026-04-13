import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Volume2 } from 'lucide-react';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { translate } from '@/services/translation.service';
import { MoodIndicator } from './MoodIndicator';
import { TranslationPopup } from './TranslationPopup';

interface NPCMessageProps {
  npcName: string;
  message: string;
  mood: string;
  onTranslate: () => void;
}

export function NPCMessage({
  npcName,
  message,
  mood,
  onTranslate,
}: NPCMessageProps): React.ReactElement {
  const { speak, isSpeaking, isSupported: ttsSupported } = useSpeechSynthesis();
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Typing effect
  useEffect(() => {
    if (!message) return;
    setDisplayedText('');
    setIsTyping(true);
    setTranslation(null);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayedText(message.slice(0, i));
      if (i >= message.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 25);
    return () => clearInterval(interval);
  }, [message]);

  const skipTyping = useCallback(() => {
    setDisplayedText(message);
    setIsTyping(false);
  }, [message]);

  const handleListen = () => {
    if (ttsSupported) speak(message);
  };

  const handleTranslate = async () => {
    if (translation) return;
    setIsTranslating(true);
    onTranslate();
    try {
      const result = await translate({ text: message, target_language: 'uz' });
      setTranslation(result.translation);
    } catch {
      setTranslation('Translation unavailable');
    } finally {
      setIsTranslating(false);
    }
  };

  const initials = npcName.charAt(0).toUpperCase();

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-sm font-semibold text-indigo-300">
          {initials}
        </div>
        <span className="text-sm font-medium text-gray-100">{npcName}</span>
        <MoodIndicator mood={mood} size="sm" />
      </div>

      <div
        className="bg-white/10 border border-white/10 rounded-xl p-4 cursor-pointer"
        onClick={isTyping ? skipTyping : undefined}
      >
        <p className="text-sm text-gray-100 leading-relaxed">
          {displayedText}
          {isTyping && <span className="inline-block w-1 h-4 bg-indigo-400 animate-pulse ml-0.5" />}
        </p>
      </div>

      <div className="flex gap-2 mt-2">
        <Button variant="ghost" size="sm" onClick={handleListen} disabled={isSpeaking || isTyping} className="text-gray-300 hover:text-white hover:bg-white/10">
          <Volume2 className="w-3.5 h-3.5 mr-1" />{isSpeaking ? 'Speaking...' : 'Listen'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void handleTranslate()}
          disabled={isTranslating || isTyping}
          className="text-gray-300 hover:text-white hover:bg-white/10"
        >
          {isTranslating ? '🇺🇿 Translating...' : '🇺🇿 Translate'}
        </Button>
      </div>

      {translation && <TranslationPopup translation={translation} />}
    </div>
  );
}
