import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
};

export function ContactButton({ icon: Icon, title, description, href, onClick, disabled }: Props) {
  const className =
    "flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:shadow-[var(--shadow)] disabled:opacity-50";

  const content = (
    <>
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent-strong)]">
        <Icon size={20} />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-[var(--muted)]">{description}</span>
      </span>
      <ChevronRight size={18} className="text-[var(--muted)]" />
    </>
  );

  if (href && !disabled) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </button>
  );
}
