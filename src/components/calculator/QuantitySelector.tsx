export function QuantitySelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="h-11 w-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-lg"
          onClick={() => onChange(Math.max(1, value - 1))}
        >
          −
        </button>
        <input
          type="number"
          min={1}
          value={value}
          onChange={(event) => onChange(Math.max(1, Number(event.target.value) || 1))}
          className="h-11 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 text-center"
        />
        <button
          type="button"
          className="h-11 w-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-lg"
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>
    </label>
  );
}
