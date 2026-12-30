import { ServiceCard, type ServiceCardData } from "@/components/services/ServiceCard";

export function ServiceCatalog({
  services,
  onSelect,
}: {
  services: ServiceCardData[];
  onSelect: (slug: string) => void;
}) {
  return (
    <section id="catalog" className="px-5 pt-8">
      <h2 className="text-xl font-semibold">Каталог услуг</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">Демонстрационные цены для учебной версии.</p>
      <div className="mt-4 grid gap-4">
        {services.map((service) => (
          <ServiceCard key={service.slug} service={service} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}
