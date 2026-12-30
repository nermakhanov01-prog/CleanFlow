"use client";

import { useMemo, useState } from "react";
import { CleaningCalculator } from "@/components/calculator/CleaningCalculator";
import { ContactLinks } from "@/components/contacts/ContactLinks";
import { HeroOffer } from "@/components/profile/HeroOffer";
import { MobileProfileLayout } from "@/components/profile/MobileProfileLayout";
import { ProfileFooter } from "@/components/profile/ProfileFooter";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ServiceCatalog } from "@/components/services/ServiceCatalog";
import type { ServiceCardData } from "@/components/services/ServiceCard";
import type { AddonOption } from "@/components/calculator/AddonSelector";

type ServiceFull = ServiceCardData & { quantityLabel: string };

export function PublicProfilePage({
  services,
  addons,
  whatsapp,
  telegram,
  demo,
}: {
  services: ServiceFull[];
  addons: AddonOption[];
  whatsapp: string;
  telegram: string;
  demo: boolean;
}) {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openCalculator = (slug?: string) => {
    if (slug) setSelectedService(slug);
    scrollTo("calculator");
  };

  const catalogServices = useMemo(() => services, [services]);

  return (
    <MobileProfileLayout>
      <ProfileHeader demo={demo} />
      <HeroOffer onCalculate={() => openCalculator()} />
      <ContactLinks
        whatsapp={whatsapp}
        telegram={telegram}
        demo={demo}
        onCatalog={() => scrollTo("catalog")}
        onLead={() => openCalculator()}
      />
      <ServiceCatalog services={catalogServices} onSelect={(slug) => openCalculator(slug)} />
      <CleaningCalculator
        services={services}
        addons={addons}
        initialService={selectedService}
        whatsapp={whatsapp}
      />
      <ProfileFooter demo={demo} />
    </MobileProfileLayout>
  );
}
