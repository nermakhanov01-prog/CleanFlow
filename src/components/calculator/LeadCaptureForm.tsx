"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { formatPhoneMask } from "@/lib/phone";

const formSchema = z.object({
  name: z.string().trim().min(2, "Минимум 2 символа."),
  phone: z.string().min(1, "Укажите телефон."),
  comment: z.string().optional(),
  consent: z.boolean().refine((value) => value, "Нужно согласие на обработку данных."),
});

export type LeadFormValues = z.infer<typeof formSchema>;

export function LeadCaptureForm({
  submitting,
  onSubmit,
}: {
  submitting: boolean;
  onSubmit: (values: LeadFormValues) => Promise<void>;
}) {
  const form = useForm<LeadFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", phone: "+7", comment: "", consent: false },
  });

  return (
    <form className="grid gap-3" onSubmit={form.handleSubmit(onSubmit)}>
      <label className="grid gap-1 text-sm">
        Имя
        <input className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3" {...form.register("name")} />
        {form.formState.errors.name ? <span className="text-xs text-red-500">{form.formState.errors.name.message}</span> : null}
      </label>
      <label className="grid gap-1 text-sm">
        Телефон
        <input
          className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3"
          value={form.watch("phone")}
          onChange={(event) => form.setValue("phone", formatPhoneMask(event.target.value), { shouldValidate: true })}
        />
        {form.formState.errors.phone ? <span className="text-xs text-red-500">{form.formState.errors.phone.message}</span> : null}
      </label>
      <label className="grid gap-1 text-sm">
        Комментарий
        <textarea className="min-h-20 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2" {...form.register("comment")} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" {...form.register("consent")} />
        <span>Согласен на обработку персональных данных</span>
      </label>
      {form.formState.errors.consent ? <span className="text-xs text-red-500">{form.formState.errors.consent.message}</span> : null}
      <button
        type="submit"
        disabled={submitting}
        className="h-12 rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white disabled:opacity-50"
      >
        {submitting ? "Отправляем…" : "Получить расчет / Заказать уборку"}
      </button>
    </form>
  );
}
