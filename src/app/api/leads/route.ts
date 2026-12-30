import { NextResponse } from "next/server";
import { z } from "zod";
import { leadSchema } from "@/lib/lead-schema";
import { normalizePhone } from "@/lib/phone";
import { PricingError } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { buildQuote } from "@/lib/quote-service";

function publicNumber(): string {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 90 + 10);
  return `CS-${stamp}${rand}`;
}

export async function POST(request: Request) {
  try {
    const parsed = leadSchema.parse(await request.json());
    const phone = normalizePhone(parsed.phone);
    if (!phone) {
      return NextResponse.json({ error: "Введите телефон в формате +7.", code: "PHONE_INVALID" }, { status: 400 });
    }

    const { service, quote } = await buildQuote(parsed.serviceSlug, parsed.quantity, parsed.addons);
    const desiredDate = parsed.desiredDate ? new Date(parsed.desiredDate) : null;
    if (parsed.desiredDate && Number.isNaN(desiredDate?.getTime())) {
      return NextResponse.json({ error: "Некорректная дата.", code: "DATE_INVALID" }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        publicNumber: publicNumber(),
        name: parsed.name.replace(/\s+/g, " ").trim(),
        phoneE164: phone,
        serviceId: service.id,
        quantity: parsed.quantity,
        desiredDate,
        comment: parsed.comment?.trim() || null,
        consent: true,
        totalTiyn: quote.totalTiyn,
        quoteSnapshot: quote,
        items: {
          create: quote.lines.map((line) => ({
            kind: line.kind,
            slug: line.slug,
            name: line.name,
            quantity: line.quantity,
            unitPriceTiyn: line.unitPriceTiyn,
            amountTiyn: line.amountTiyn,
          })),
        },
      },
    });

    return NextResponse.json({
      id: lead.id,
      publicNumber: lead.publicNumber,
      status: lead.status,
      totalTiyn: lead.totalTiyn,
      message: "Заявка успешно принята",
    });
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 400 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Проверьте поля формы.", code: "VALIDATION_ERROR" }, { status: 400 });
    }
    return NextResponse.json({ error: "Не удалось сохранить заявку.", code: "LEAD_CREATE_FAILED" }, { status: 500 });
  }
}
