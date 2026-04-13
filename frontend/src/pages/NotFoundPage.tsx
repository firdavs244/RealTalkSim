import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { Home } from 'lucide-react';

export function NotFoundPage(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-gradient mb-4">404</p>
        <h1 className="text-2xl font-semibold text-gray-100 mb-2">Page not found</h1>
        <p className="text-sm text-gray-400 mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Button onClick={() => navigate(ROUTES.DASHBOARD)}>
          <Home className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
