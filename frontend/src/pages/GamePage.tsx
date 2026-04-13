import { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { useGameStore } from '@/stores/game.store';
import { GameShell } from '@/components/game/GameShell';
import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

const VALID_ENVIRONMENTS = ['office', 'airport'];

export function GamePage(): React.ReactElement {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const resetGame = useGameStore((s) => s.resetGame);

  const environment = id ?? '';
  const difficulty = searchParams.get('difficulty') ?? user?.preferred_level ?? 'A2';

  useEffect(() => {
    return () => {
      resetGame();
    };
  }, [resetGame]);

  if (!VALID_ENVIRONMENTS.includes(environment)) {
    return (
      <div className="h-screen flex items-center justify-center bg-surface">
        <div className="bg-surface-100/60 backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 max-w-sm text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-rose-500/10 rounded-xl">
              <AlertTriangle className="h-8 w-8 text-rose-400" />
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Invalid Environment</h2>
          <p className="text-sm text-gray-400 mb-4">
            The environment &quot;{environment}&quot; is not available.
          </p>
          <Button onClick={() => navigate(ROUTES.DASHBOARD)} fullWidth>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-surface">
      <GameShell environment={environment} difficulty={difficulty} />
    </div>
  );
}
