export const company = {
  name: "CLEAN SPACE",
  city: "Астана",
  status: "Принимаем заявки",
  headline: "Чистый дом. Больше времени для себя",
  description:
    "Профессиональная уборка квартир, домов и офисов. Рассчитайте стоимость и оставьте заявку — менеджер свяжется для подтверждения даты и условий.",
};

export function getPublicContacts() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE?.replace(/\D/g, "") ?? "";
  const telegram = process.env.NEXT_PUBLIC_TELEGRAM_USERNAME?.replace(/^@/, "") ?? "";
  const demo =
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
    process.env.DEMO_MODE === "true" ||
    !whatsapp ||
    !telegram;
  return { whatsapp, telegram, demo };
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string | null {
  if (!/^\d{11}$/.test(phoneDigits)) return null;
  const url = new URL(`https://wa.me/${phoneDigits}`);
  url.searchParams.set("text", message);
  if (url.hostname !== "wa.me") return null;
  return url.toString();
}

export function buildTelegramUrl(username: string): string | null {
  if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) return null;
  return `https://t.me/${username}`;
}
