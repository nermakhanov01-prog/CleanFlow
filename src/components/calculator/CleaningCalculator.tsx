"use client";

import { useEffect, useMemo, useState } from "react";
import { AddonSelector, type AddonOption } from "@/components/calculator/AddonSelector";
import { LeadCaptureForm, type LeadFormValues } from "@/components/calculator/LeadCaptureForm";
import { PriceSummary, type QuoteView } from "@/components/calculator/PriceSummary";
import { QuantitySelector } from "@/components/calculator/QuantitySelector";
import { QuizNavigation } from "@/components/calculator/QuizNavigation";
import { QuizProgress } from "@/components/calculator/QuizProgress";
import { ServiceSelector } from "@/components/calculator/ServiceSelector";
import type { ServiceCardData } from "@/components/services/ServiceCard";
import { buildWhatsAppUrl } from "@/lib/config";
import { isValidKzPhone } from "@/lib/phone";

type ServiceFull = ServiceCardData & { quantityLabel: string };

type SuccessState = {
  publicNumber: string;
  whatsappUrl: string | null;
};

export function CleaningCalculator({
  services,
  addons,
  initialService,
  whatsapp,
}: {
  services: ServiceFull[];
  addons: AddonOption[];
  initialService: string | null;
  whatsapp: string;
}) {
  const [step, setStep] = useState(1);
  const [serviceSlug, setServiceSlug] = useState<string | null>(initialService);
  const [quantity, setQuantity] = useState(40);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
  const [desiredDate, setDesiredDate] = useState("");
  const [quote, setQuote] = useState<QuoteView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const service = useMemo(
    () => services.find((item) => item.slug === serviceSlug) ?? null,
    [serviceSlug, services],
  );

  useEffect(() => {
    if (initialService) {
      setServiceSlug(initialService);
      setStep(2);
    }
  }, [initialService]);

  useEffect(() => {
    if (service && service.unit !== "PER_SQUARE_METER") {
      setQuantity(1);
    } else if (service) {
      setQuantity((current) => (current < 10 ? 40 : current));
    }
  }, [service]);

  async function recalc() {
    if (!serviceSlug) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceSlug,
          quantity,
          addons: Object.entries(selectedAddons).map(([slug, qty]) => ({ slug, quantity: qty })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка расчёта");
      setQuote(data);
    } catch (err) {
      setQuote(null);
      setError(err instanceof Error ? err.message : "Ошибка расчёта");
    } finally {
      setLoading(false);
    }
  }

  async function goNext() {
    if (step === 1 && !serviceSlug) {
      setError("Выберите услугу.");
      return;
    }
    if (step === 2 && quantity < 1) {
      setError("Укажите количество.");
      return;
    }
    if (step === 3 || step === 2) {
      await recalc();
    }
    setError(null);
    setStep((current) => Math.min(5, current + 1));
  }

  async function submitLead(values: LeadFormValues) {
    if (!serviceSlug) return;
    if (!isValidKzPhone(values.phone)) {
      setError("Введите телефон в формате +7.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          phone: values.phone,
          comment: values.comment,
          consent: values.consent,
          serviceSlug,
          quantity,
          desiredDate: desiredDate || null,
          addons: Object.entries(selectedAddons).map(([slug, qty]) => ({ slug, quantity: qty })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось отправить заявку");
      const message = `Здравствуйте! Заявка ${data.publicNumber}. Услуга: ${service?.name}. Предварительная стоимость рассчитана на сайте.`;
      setSuccess({
        publicNumber: data.publicNumber,
        whatsappUrl: buildWhatsAppUrl(whatsapp, message),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось отправить заявку");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <section id="calculator" className="px-5 pt-8">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow)]">
          <h2 className="text-xl font-semibold">Заявка успешно принята</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Номер заявки: {success.publicNumber}. Это не подтверждённое бронирование. Менеджер свяжется для уточнения даты и условий.
          </p>
          {success.whatsappUrl ? (
            <a
              href={success.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white"
            >
              Перейти в WhatsApp
            </a>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section id="calculator" className="px-5 pt-8">
      <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow)]">
        <h2 className="text-xl font-semibold">Калькулятор уборки</h2>
        <div className="mt-4">
          <QuizProgress step={step} />
        </div>
        <div className="mt-4 grid gap-4">
          {step === 1 ? <ServiceSelector services={services} value={serviceSlug} onChange={setServiceSlug} /> : null}
          {step === 2 && service ? (
            <QuantitySelector label={service.quantityLabel} value={quantity} onChange={setQuantity} />
          ) : null}
          {step === 3 ? (
            <AddonSelector
              addons={addons}
              selected={selectedAddons}
              onToggle={(slug) =>
                setSelectedAddons((current) => {
                  const next = { ...current };
                  if (next[slug]) delete next[slug];
                  else next[slug] = 1;
                  return next;
                })
              }
            />
          ) : null}
          {step === 4 ? (
            <>
              <PriceSummary quote={quote} loading={loading} />
              <label className="grid gap-1 text-sm">
                Желаемая дата
                <input
                  type="date"
                  value={desiredDate}
                  onChange={(event) => setDesiredDate(event.target.value)}
                  className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3"
                />
              </label>
            </>
          ) : null}
          {step === 5 ? (
            <>
              <PriceSummary quote={quote} loading={loading} />
              <LeadCaptureForm submitting={submitting} onSubmit={submitLead} />
            </>
          ) : null}
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
        </div>
        {step < 5 ? (
          <QuizNavigation
            step={step}
            canNext={step !== 1 || Boolean(serviceSlug)}
            onBack={() => setStep((current) => Math.max(1, current - 1))}
            onNext={goNext}
          />
        ) : (
          <QuizNavigation
            step={step}
            canNext
            submitting={submitting}
            onBack={() => setStep(4)}
            onNext={() => undefined}
          />
        )}
      </div>
    </section>
  );
}
