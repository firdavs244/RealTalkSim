import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Snowflake, Lightbulb, Zap, Package, type LucideIcon } from 'lucide-react';
import { useRouletteStore } from '@/stores/roulette.store';

const ITEM_LABELS: Record<string, { Icon: LucideIcon; label: string }> = {
  streak_freeze: { Icon: Snowflake, label: 'Streak Freeze' },
  hint_token: { Icon: Lightbulb, label: 'Hint Token' },
  xp_boost: { Icon: Zap, label: '2× XP Boost' },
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
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
        Inventory
      </h3>
      <div className="flex gap-3 flex-wrap">
        {items.map((item) => {
          const meta = ITEM_LABELS[item.item_type] ?? { Icon: Package, label: item.item_type };
          return (
            <div
              key={item.item_type}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.06] rounded-xl text-sm"
            >
              <meta.Icon className="w-4 h-4 text-accent-violet" />
              <span className="text-gray-300 font-medium">{meta.label}</span>
              <span className="text-xs text-gray-500">×{item.quantity}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
