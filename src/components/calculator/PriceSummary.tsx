import { formatKzt } from "@/lib/money";

export type QuoteView = {
  lines: Array<{ name: string; quantity: number; amountTiyn: number }>;
  totalTiyn: number;
};

export function PriceSummary({ quote, loading }: { quote: QuoteView | null; loading: boolean }) {
  if (loading) {
    return <p className="text-sm text-[var(--muted)]">Считаем стоимость…</p>;
  }
  if (!quote) {
    return <p className="text-sm text-[var(--muted)]">Расчёт появится после выбора параметров.</p>;
  }
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="grid gap-2 text-sm">
        {quote.lines.map((line) => (
          <div key={`${line.name}-${line.quantity}`} className="flex justify-between gap-3">
            <span>
              {line.name}
              {line.quantity > 1 ? ` × ${line.quantity}` : ""}
            </span>
            <span>{formatKzt(line.amountTiyn)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between border-t border-[var(--border)] pt-3 text-base font-semibold">
        <span>Итого</span>
        <span>{formatKzt(quote.totalTiyn)}</span>
      </div>
    </div>
  );
}
