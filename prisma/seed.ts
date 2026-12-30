import { PrismaClient, PricingUnit } from "@prisma/client";

const prisma = new PrismaClient();

const services = [
  {
    slug: "maintenance",
    name: "Поддерживающая уборка",
    description: "Регулярная уборка квартиры: пыль, полы, кухня и санузел в согласованном объёме.",
    imagePath: "/images/maintenance.jpg",
    unit: PricingUnit.PER_SQUARE_METER,
    unitPriceTiyn: 35000,
    minPriceTiyn: 1_500_000,
    quantityLabel: "Площадь, м²",
    sortOrder: 1,
  },
  {
    slug: "deep",
    name: "Генеральная уборка",
    description: "Глубокая уборка всех комнат, кухни и санузлов с акцентом на труднодоступные места.",
    imagePath: "/images/deep.jpg",
    unit: PricingUnit.PER_SQUARE_METER,
    unitPriceTiyn: 65000,
    minPriceTiyn: 1_500_000,
    quantityLabel: "Площадь, м²",
    sortOrder: 2,
  },
  {
    slug: "renovation",
    name: "Уборка после ремонта",
    description: "Удаление строительной пыли, следов ремонта и подготовка помещения к заселению.",
    imagePath: "/images/renovation.jpg",
    unit: PricingUnit.PER_SQUARE_METER,
    unitPriceTiyn: 95000,
    minPriceTiyn: 1_500_000,
    quantityLabel: "Площадь, м²",
    sortOrder: 3,
  },
  {
    slug: "office",
    name: "Уборка офисов",
    description: "Поддерживающая уборка офисных помещений, переговорных и общих зон.",
    imagePath: "/images/office.jpg",
    unit: PricingUnit.PER_SQUARE_METER,
    unitPriceTiyn: 30000,
    minPriceTiyn: 1_500_000,
    quantityLabel: "Площадь, м²",
    sortOrder: 4,
  },
  {
    slug: "sofa",
    name: "Химчистка дивана",
    description: "Выездная химчистка дивана с учётом количества посадочных мест.",
    imagePath: "/images/sofa.jpg",
    unit: PricingUnit.PER_ITEM,
    unitPriceTiyn: 1_200_000,
    minPriceTiyn: 1_200_000,
    quantityLabel: "Количество диванов",
    sortOrder: 5,
  },
  {
    slug: "windows",
    name: "Мойка окон",
    description: "Мойка окон с внутренней стороны. Количество считается по створкам.",
    imagePath: "/images/windows.jpg",
    unit: PricingUnit.PER_WINDOW,
    unitPriceTiyn: 200_000,
    minPriceTiyn: 200_000,
    quantityLabel: "Количество окон",
    sortOrder: 6,
  },
];

const addons = [
  {
    slug: "addon-windows",
    name: "Мойка окон",
    description: "Дополнительная мойка окон к основной уборке.",
    unitPriceTiyn: 200_000,
    sortOrder: 1,
  },
  {
    slug: "addon-oven",
    name: "Чистка духовки",
    description: "Очистка духовки внутри и снаружи.",
    unitPriceTiyn: 400_000,
    sortOrder: 2,
  },
  {
    slug: "addon-fridge",
    name: "Чистка холодильника",
    description: "Разморозка не входит. Мойка внутренних поверхностей.",
    unitPriceTiyn: 350_000,
    sortOrder: 3,
  },
  {
    slug: "addon-furniture",
    name: "Химчистка мебели",
    description: "Химчистка одного предмета мягкой мебели.",
    unitPriceTiyn: 800_000,
    sortOrder: 4,
  },
];

async function main() {
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }
  for (const addon of addons) {
    await prisma.serviceAddon.upsert({
      where: { slug: addon.slug },
      update: addon,
      create: addon,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
