import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export function GamePage(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <PageContainer title="Practice">
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-indigo-100 rounded-xl">
              <MessageCircle className="h-10 w-10 text-indigo-600" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Conversation Practice
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Select an environment from the Dashboard to start a conversation.
            Choose your difficulty level and practice real-world English skills.
          </p>
          <Button
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to Dashboard
          </Button>
        </Card>
      </div>
    </PageContainer>
  );
}
