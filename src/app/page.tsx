import { PublicProfilePage } from "@/components/profile/PublicProfilePage";
import { getPublicContacts } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, addons] = await Promise.all([
    prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.serviceAddon.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const contacts = getPublicContacts();

  return (
    <PublicProfilePage
      services={services.map((service) => ({
        slug: service.slug,
        name: service.name,
        description: service.description,
        imagePath: service.imagePath,
        unitPriceTiyn: service.unitPriceTiyn,
        unit: service.unit,
        quantityLabel: service.quantityLabel,
      }))}
      addons={addons.map((addon) => ({
        slug: addon.slug,
        name: addon.name,
        description: addon.description,
        unitPriceTiyn: addon.unitPriceTiyn,
      }))}
      whatsapp={contacts.whatsapp}
      telegram={contacts.telegram}
      demo={contacts.demo}
    />
  );
}
