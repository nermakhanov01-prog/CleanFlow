import { prisma } from "@/lib/prisma";
import { calculateQuote, PricingError, type QuoteAddonInput } from "@/lib/pricing";

export async function buildQuote(serviceSlug: string, quantity: number, addonInputs: QuoteAddonInput[]) {
  const service = await prisma.service.findFirst({
    where: { slug: serviceSlug, isActive: true },
  });
  if (!service) {
    throw new PricingError("Услуга не найдена.", "SERVICE_NOT_FOUND");
  }

  const addonSlugs = addonInputs.map((item) => item.slug);
  const addons = addonSlugs.length
    ? await prisma.serviceAddon.findMany({
        where: { slug: { in: addonSlugs }, isActive: true },
      })
    : [];

  if (addons.length !== new Set(addonSlugs).size) {
    throw new PricingError("Выбрана недоступная дополнительная услуга.", "ADDON_NOT_FOUND");
  }

  const selected = addonInputs.map((input) => {
    const addon = addons.find((item) => item.slug === input.slug);
    if (!addon) {
      throw new PricingError("Выбрана недоступная дополнительная услуга.", "ADDON_NOT_FOUND");
    }
    return { ...addon, quantity: input.quantity };
  });

  return {
    service,
    quote: calculateQuote({
      service,
      quantity,
      addons: selected,
    }),
  };
}
