import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { useRouletteStore } from '@/stores/roulette.store';

const ITEM_LABELS: Record<string, { icon: string; label: string }> = {
  streak_freeze: { icon: '🧊', label: 'Streak Freeze' },
  hint_token: { icon: '💡', label: 'Hint Token' },
  xp_boost: { icon: '⚡', label: '2× XP Boost' },
};

export function InventoryBar(): React.ReactElement {
  const { inventory, fetchInventory } = useRouletteStore();

  useEffect(() => {
    void fetchInventory();
  }, [fetchInventory]);

  const items = inventory.filter((item) => item.quantity > 0);

  if (items.length === 0) return <></>;

  return (
    <Card>
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
        Inventory
      </h3>
      <div className="flex gap-3 flex-wrap">
        {items.map((item) => {
          const meta = ITEM_LABELS[item.item_type] ?? { icon: '📦', label: item.item_type };
          return (
            <div
              key={item.item_type}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-50 rounded-lg text-sm"
            >
              <span>{meta.icon}</span>
              <span className="text-gray-700 font-medium">{meta.label}</span>
              <span className="text-xs text-gray-400">×{item.quantity}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
