import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { cn } from '@/utils/cn';

interface HintPanelProps {
  hints: { level1: string; level2: string; level3: string; uzbek: string };
  onReveal: (level: 1 | 2 | 3) => void;
  currentLevel: number;
}

export function HintPanel({ hints, onReveal, currentLevel }: HintPanelProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [displayLevel, setDisplayLevel] = useState<number>(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [isOpen]);

  const handleClick = () => {
    if (!isOpen) {
      // Open and reveal next level
      const nextLevel = Math.min(currentLevel + 1, 3) as 1 | 2 | 3;
      if (nextLevel > currentLevel) {
        onReveal(nextLevel);
      }
      setDisplayLevel(nextLevel);
      setIsOpen(true);
    } else {
      // Cycle through levels
      if (displayLevel < 3 && displayLevel < currentLevel + 1) {
        const next = (displayLevel + 1) as 1 | 2 | 3;
        if (next > currentLevel) onReveal(next);
        setDisplayLevel(next);
      } else {
        setIsOpen(false);
      }
    }
  };

  const hintText =
    displayLevel === 1 ? hints.level1 :
    displayLevel === 2 ? hints.level2 :
    displayLevel === 3 ? hints.level3 : '';

  const hintLabel =
    displayLevel === 1 ? 'Direction' :
    displayLevel === 2 ? 'Vocabulary' :
    displayLevel === 3 ? 'Example' : '';

  return (
    <div className="relative" ref={popoverRef}>
      <button
        onClick={handleClick}
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors',
          currentLevel > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-700/50 text-gray-400 hover:text-gray-200',
        )}
        title={`Hints (${currentLevel}/3 used)`}
      >
        <Lightbulb className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {isOpen && hintText && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 left-0 w-64 bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl z-50"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-amber-400 font-medium flex items-center gap-1">
                <Lightbulb className="w-3 h-3" /> {hintLabel} ({displayLevel}/3)
              </span>
              <span className="text-xs text-gray-500">-10 pts each</span>
            </div>
            <p className="text-sm text-gray-200">{hintText}</p>
            {displayLevel === 3 && hints.uzbek && (
              <p className="text-xs text-sky-400 mt-2 border-t border-gray-700 pt-2">
                🇺🇿 {hints.uzbek}
              </p>
            )}
            {/* Popover arrow */}
            <div className="absolute -bottom-1 left-4 w-2 h-2 bg-gray-800 border-b border-r border-gray-600 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
