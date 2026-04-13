import { Loader2, Swords, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface PvPMatchmakingProps {
  isConnected: boolean;
  onCancel: () => void;
}

export function PvPMatchmaking({
  isConnected,
  onCancel,
}: PvPMatchmakingProps): React.ReactElement {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-accent-violet/15 flex items-center justify-center animate-pulse">
          <Swords className="w-10 h-10 text-accent-violet" />
        </div>
        <div className="absolute -bottom-1 -right-1">
          {isConnected ? (
            <div className="w-6 h-6 rounded-full bg-emerald-500/15 flex items-center justify-center">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center">
              <WifiOff className="w-3.5 h-3.5 text-gray-500" />
            </div>
          )}
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-100 mb-2">
          Finding Opponent...
        </h2>
        <p className="text-sm text-gray-400 max-w-xs">
          Searching for a player with similar skill level. This may take a moment.
        </p>
      </div>

      <div className="flex items-center gap-2 text-accent-violet">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm font-medium">Matchmaking in progress</span>
      </div>

      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}
