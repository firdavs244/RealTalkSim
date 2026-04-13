import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Swords } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { PvPHistoryList } from '@/components/pvp/PvPHistoryList';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { usePvPStore } from '@/stores/pvp.store';
import { ROUTES } from '@/constants/routes';

export function PvPHistoryPage(): React.ReactElement {
  const navigate = useNavigate();
  const { history, fetchHistory } = usePvPStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      await fetchHistory();
      setIsLoading(false);
    }
    void load();
  }, [fetchHistory]);

  return (
    <PageContainer title="PvP History">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Swords className="w-6 h-6 text-accent-violet" />
          <h1 className="text-xl font-bold text-gray-100">Battle History</h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(ROUTES.PVP)}
          leftIcon={<Swords className="w-4 h-4" />}
        >
          New Battle
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" className="text-accent-violet" />
        </div>
      ) : (
        <PvPHistoryList battles={history} />
      )}
    </PageContainer>
  );
}
