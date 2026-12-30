import { formatKzt } from "@/lib/money";

export type AddonOption = {
  slug: string;
  name: string;
  description: string;
  unitPriceTiyn: number;
};

export function AddonSelector({
  addons,
  selected,
  onToggle,
}: {
  addons: AddonOption[];
  selected: Record<string, number>;
  onToggle: (slug: string) => void;
}) {
  return (
    <div className="grid gap-2">
      {addons.map((addon) => {
        const active = Boolean(selected[addon.slug]);
        return (
          <button
            key={addon.slug}
            type="button"
            onClick={() => onToggle(addon.slug)}
            className={`rounded-2xl border px-4 py-3 text-left ${
              active ? "border-[var(--accent)] bg-[var(--accent)]/10" : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-semibold">{addon.name}</span>
                <span className="block text-xs text-[var(--muted)]">{addon.description}</span>
              </span>
              <span className="text-sm font-medium">{formatKzt(addon.unitPriceTiyn)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
