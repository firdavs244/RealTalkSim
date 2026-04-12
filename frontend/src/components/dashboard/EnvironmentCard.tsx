import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EnvironmentIcon } from '@/components/shared/EnvironmentIcon';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/constants/routes';

interface EnvironmentCardProps {
  id: string;
  name: string;
  description: string;
  locked: boolean;
  difficulty: string;
}

export function EnvironmentCard({
  id,
  name,
  description,
  locked,
  difficulty,
}: EnvironmentCardProps): React.ReactElement {
  const navigate = useNavigate();

  const handleClick = () => {
    if (!locked) {
      navigate(ROUTES.gamePath(`${id}?difficulty=${difficulty}`));
    }
  };

  return (
    <Card hover={!locked} onClick={locked ? undefined : handleClick}>
      <div className={cn('flex items-start gap-3', locked && 'opacity-50')}>
        <div className={cn(
          'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
          locked ? 'bg-gray-100' : 'bg-indigo-50',
        )}>
          {locked ? (
            <Lock className="w-5 h-5 text-gray-400" />
          ) : (
            <EnvironmentIcon environment={id} className="text-indigo-600" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-medium text-gray-900">{name}</span>
            {locked && <Badge variant="warning" size="sm">Premium</Badge>}
          </div>
          <p className="text-sm text-gray-500 truncate">{description}</p>
        </div>
      </div>
    </Card>
  );
}
