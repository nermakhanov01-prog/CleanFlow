import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { company } from "@/lib/config";

export function ProfileHeader({ demo }: { demo: boolean }) {
  return (
    <header className="px-5 pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-lg font-bold text-white shadow-[var(--shadow)]">
            CS
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight">{company.name}</p>
            <p className="text-sm text-[var(--muted)]">{company.city}</p>
          </div>
        </div>
        <ThemeToggle />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-medium text-[var(--accent-strong)]">
          {company.status}
        </span>
        {demo ? (
          <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
            Демонстрационный режим
          </span>
        ) : null}
      </div>
      <h1 className="mt-4 text-[1.7rem] leading-tight font-semibold">{company.headline}</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{company.description}</p>
    </header>
  );
}
