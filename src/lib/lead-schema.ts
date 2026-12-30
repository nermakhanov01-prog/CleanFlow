import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Имя должно содержать минимум 2 символа.")
    .max(100, "Имя слишком длинное.")
    .regex(/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі\s-]+$/, "Имя может содержать только буквы, пробел и дефис."),
  phone: z.string().min(1, "Укажите телефон."),
  serviceSlug: z.string().min(1, "Выберите услугу."),
  quantity: z.number().int().positive(),
  addons: z
    .array(
      z.object({
        slug: z.string(),
        quantity: z.number().int().positive(),
      }),
    )
    .default([]),
  desiredDate: z.string().optional().nullable(),
  comment: z.string().max(1000).optional().nullable(),
  consent: z.literal(true, { errorMap: () => ({ message: "Нужно согласие на обработку персональных данных." }) }),
}).superRefine((value, ctx) => {
  if (!normalizePhone(value.phone)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["phone"],
      message: "Введите телефон в формате +7.",
    });
  }
});
