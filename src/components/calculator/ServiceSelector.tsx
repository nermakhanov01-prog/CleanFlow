import type { ServiceCardData } from "@/components/services/ServiceCard";

export function ServiceSelector({
  services,
  value,
  onChange,
}: {
  services: ServiceCardData[];
  value: string | null;
  onChange: (slug: string) => void;
}) {
  return (
    <div className="grid gap-2">
      {services.map((service) => (
        <button
          key={service.slug}
          type="button"
          onClick={() => onChange(service.slug)}
          className={`rounded-2xl border px-4 py-3 text-left ${
            value === service.slug
              ? "border-[var(--accent)] bg-[var(--accent)]/10"
              : "border-[var(--border)] bg-[var(--surface)]"
          }`}
        >
          <span className="block text-sm font-semibold">{service.name}</span>
        </button>
      ))}
    </div>
  );
}
