import { NextResponse } from "next/server";
import { z } from "zod";
import { PricingError } from "@/lib/pricing";
import { buildQuote } from "@/lib/quote-service";

const schema = z.object({
  serviceSlug: z.string().min(1),
  quantity: z.number().int().positive(),
  addons: z
    .array(
      z.object({
        slug: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .default([]),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const { quote } = await buildQuote(body.serviceSlug, body.quantity, body.addons);
    return NextResponse.json(quote);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Проверьте параметры расчёта.", code: "VALIDATION_ERROR" }, { status: 400 });
    }
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 400 });
    }
    return NextResponse.json({ error: "Не удалось рассчитать стоимость.", code: "CALCULATE_FAILED" }, { status: 500 });
  }
}
