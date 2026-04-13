import { Mic, MicOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { cn } from '@/utils/cn';

interface SpeechInputProps {
  onSubmit: (transcript: string) => void;
  isLoading: boolean;
  onSwitchToWrite: () => void;
}

export function SpeechInput({ onSubmit, isLoading, onSwitchToWrite }: SpeechInputProps): React.ReactElement {
  const {
    startListening,
    stopListening,
    transcript,
    interimTranscript,
    isListening,
    isSupported,
    error,
    resetTranscript,
  } = useSpeechRecognition();

  if (!isSupported) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-gray-500 mb-3">
          Speech recognition is not supported in your browser. Please use text input.
        </p>
        <Button variant="secondary" onClick={onSwitchToWrite}>
          Switch to Write Mode
        </Button>
      </div>
    );
  }

  // State 3: Transcript ready
  if (!isListening && transcript) {
    return (
      <div className="space-y-3">
        <div className="border border-white/[0.1] rounded-lg p-3">
          <p className="text-sm text-gray-200">{transcript}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => resetTranscript()}
            fullWidth
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Try Again
          </Button>
          <Button
            onClick={() => onSubmit(transcript)}
            isLoading={isLoading}
            fullWidth
          >
            Submit Response
          </Button>
        </div>
      </div>
    );
  }

  // State 2: Listening
  if (isListening) {
    return (
      <div className="flex flex-col items-center py-4 space-y-3">
        <button
          onClick={stopListening}
          className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center animate-pulse"
        >
          <MicOff className="w-8 h-8 text-white" />
        </button>
        <p className="text-sm text-gray-600">Listening...</p>
        <div className="flex items-center gap-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn('w-1 bg-red-400 rounded-full animate-pulse')}
              style={{
                height: `${16 + Math.random() * 16}px`,
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
        {(interimTranscript || transcript) && (
          <div className="text-center">
            {transcript && <p className="text-sm text-gray-900">{transcript}</p>}
            {interimTranscript && <p className="text-sm text-gray-400 italic">{interimTranscript}</p>}
          </div>
        )}
      </div>
    );
  }

  // State 1: Ready
  return (
    <div className="flex flex-col items-center py-4 space-y-3">
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <button
        onClick={startListening}
        className="w-16 h-16 bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center justify-center transition-colors"
      >
        <Mic className="w-8 h-8 text-white" />
      </button>
      <p className="text-sm text-gray-500">Tap to start speaking</p>
    </div>
  );
}
