import { motion } from 'framer-motion';

interface InteractionHintProps {
  npcName: string;
}

export function InteractionHint({ npcName }: InteractionHintProps): React.ReactElement {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: [0, -6, 0] }}
      exit={{ opacity: 0, y: 10 }}
      transition={{
        opacity: { duration: 0.2 },
        y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
      }}
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10"
    >
      <div className="bg-black/70 text-white text-sm px-4 py-2 rounded-lg whitespace-nowrap">
        Press <kbd className="px-1.5 py-0.5 bg-white/20 rounded text-xs font-mono">SPACE</kbd> to talk to {npcName}
      </div>
    </motion.div>
  );
}
