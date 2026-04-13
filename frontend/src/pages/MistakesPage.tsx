import { PageContainer } from '@/components/layout/PageContainer';
import { MistakeJournal } from '@/components/mistakes/MistakeJournal';

export function MistakesPage(): React.ReactElement {
  return (
    <PageContainer title="Mistake Journal">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-100 tracking-tight">
          Mistake Journal
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Track your mistakes and learn from patterns to improve faster.
        </p>
      </div>
      <MistakeJournal />
    </PageContainer>
  );
}
