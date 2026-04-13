import { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { useGameStore } from '@/stores/game.store';
import { GameShell } from '@/components/game/GameShell';
import { Card } from '@/components/ui/Card';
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
      <div className="h-screen flex items-center justify-center bg-gray-900">
        <Card className="max-w-sm text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Invalid Environment</h2>
          <p className="text-sm text-gray-500 mb-4">
            The environment &quot;{environment}&quot; is not available.
          </p>
          <Button onClick={() => navigate(ROUTES.DASHBOARD)} fullWidth>
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <GameShell environment={environment} difficulty={difficulty} />
    </div>
  );
}
