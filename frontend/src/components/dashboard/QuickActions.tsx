import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

export function QuickActions(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <div className="space-y-3">
      <Button
        fullWidth
        onClick={() => navigate(ROUTES.gamePath('office?difficulty=A2'))}
      >
        Quick Practice
      </Button>
      <Button
        variant="secondary"
        fullWidth
        onClick={() => navigate(ROUTES.PVP)}
      >
        Find Opponent
      </Button>
    </div>
  );
}
