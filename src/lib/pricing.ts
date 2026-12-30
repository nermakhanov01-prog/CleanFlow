import type { PricingUnit } from "@prisma/client";

export type QuoteAddonInput = {
  slug: string;
  quantity: number;
};

export type CatalogService = {
  id: string;
  slug: string;
  name: string;
  unit: PricingUnit;
  unitPriceTiyn: number;
  minPriceTiyn: number;
};

export type CatalogAddon = {
  id: string;
  slug: string;
  name: string;
  unitPriceTiyn: number;
};

export type QuoteLine = {
  kind: "SERVICE" | "ADDON" | "MINIMUM";
  slug: string;
  name: string;
  quantity: number;
  unitPriceTiyn: number;
  amountTiyn: number;
};

export type QuoteResult = {
  serviceSlug: string;
  quantity: number;
  lines: QuoteLine[];
  subtotalTiyn: number;
  totalTiyn: number;
};

export class PricingError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

export function calculateQuote(params: {
  service: CatalogService;
  quantity: number;
  addons: Array<CatalogAddon & { quantity: number }>;
}): QuoteResult {
  const { service, quantity, addons } = params;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
    throw new PricingError("Укажите корректное количество.", "QUANTITY_INVALID");
  }

  const rawMain = service.unitPriceTiyn * quantity;
  const mainAmount = Math.max(rawMain, service.minPriceTiyn);
  const lines: QuoteLine[] = [
    {
      kind: "SERVICE",
      slug: service.slug,
      name: service.name,
      quantity,
      unitPriceTiyn: service.unitPriceTiyn,
      amountTiyn: rawMain,
    },
  ];

  if (mainAmount > rawMain) {
    lines.push({
      kind: "MINIMUM",
      slug: "minimum",
      name: "Минимальная стоимость",
      quantity: 1,
      unitPriceTiyn: mainAmount - rawMain,
      amountTiyn: mainAmount - rawMain,
    });
  }

  let addonsTotal = 0;
  for (const addon of addons) {
    if (!Number.isInteger(addon.quantity) || addon.quantity < 1 || addon.quantity > 100) {
      throw new PricingError("Некорректное количество дополнительной услуги.", "ADDON_QTY_INVALID");
    }
    const amount = addon.unitPriceTiyn * addon.quantity;
    addonsTotal += amount;
    lines.push({
      kind: "ADDON",
      slug: addon.slug,
      name: addon.name,
      quantity: addon.quantity,
      unitPriceTiyn: addon.unitPriceTiyn,
      amountTiyn: amount,
    });
  }

  const totalTiyn = mainAmount + addonsTotal;
  return {
    serviceSlug: service.slug,
    quantity,
    lines,
    subtotalTiyn: rawMain + addonsTotal,
    totalTiyn,
  };
}
