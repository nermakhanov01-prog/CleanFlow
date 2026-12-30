import { formatFromPrice } from "@/lib/money";

export type ServiceCardData = {
  slug: string;
  name: string;
  description: string;
  imagePath: string;
  unitPriceTiyn: number;
  unit: "PER_SQUARE_METER" | "PER_ITEM" | "PER_WINDOW";
};

function unitSuffix(unit: ServiceCardData["unit"]) {
  if (unit === "PER_SQUARE_METER") return "/м²";
  if (unit === "PER_WINDOW") return "/окно";
  return "";
}

export function ServiceCard({
  service,
  onSelect,
}: {
  service: ServiceCardData;
  onSelect: (slug: string) => void;
}) {
  return (
    <article className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)] transition hover:-translate-y-0.5">
      <img src={service.imagePath} alt={service.name} className="h-40 w-full object-cover" />
      <div className="p-4">
        <h3 className="text-base font-semibold">{service.name}</h3>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{service.description}</p>
        <p className="mt-3 text-sm font-semibold text-[var(--accent-strong)]">
          {formatFromPrice(service.unitPriceTiyn, unitSuffix(service.unit))}
        </p>
        <button
          type="button"
          onClick={() => onSelect(service.slug)}
          className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white"
        >
          Рассчитать
        </button>
      </div>
    </article>
  );
}
