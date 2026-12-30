"use client";

import { Calculator, ClipboardList, MessageCircle, Send } from "lucide-react";
import { ContactButton } from "@/components/contacts/ContactButton";
import { buildTelegramUrl, buildWhatsAppUrl } from "@/lib/config";

type Props = {
  whatsapp: string;
  telegram: string;
  demo: boolean;
  onCatalog: () => void;
  onLead: () => void;
};

export function ContactLinks({ whatsapp, telegram, demo, onCatalog, onLead }: Props) {
  const wa = buildWhatsAppUrl(
    whatsapp,
    "Здравствуйте! Хочу рассчитать стоимость уборки CLEAN SPACE.",
  );
  const tg = buildTelegramUrl(telegram);

  return (
    <section className="grid gap-3 px-5 pt-5">
      <ContactButton
        icon={MessageCircle}
        title="WhatsApp"
        description={demo ? "Демо-контакт, не является реальной заявкой" : "Написать менеджеру"}
        href={wa ?? undefined}
        disabled={!wa}
      />
      <ContactButton
        icon={Send}
        title="Telegram"
        description={demo ? "Демо-контакт для демонстрации" : "Открыть Telegram"}
        href={tg ?? undefined}
        disabled={!tg}
      />
      <ContactButton
        icon={Calculator}
        title="Каталог услуг"
        description="Посмотреть цены и выбрать услугу"
        onClick={onCatalog}
      />
      <ContactButton
        icon={ClipboardList}
        title="Оставить заявку"
        description="Открыть форму расчёта и заявки"
        onClick={onLead}
      />
    </section>
  );
}
