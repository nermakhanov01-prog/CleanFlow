export function HeroOffer({ onCalculate }: { onCalculate: () => void }) {
  return (
    <section className="px-5 pt-5">
      <div className="overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-[var(--shadow)]">
        <img src="/images/hero.jpg" alt="Светлая квартира после уборки" className="h-52 w-full object-cover" />
        <div className="p-5">
          <p className="text-sm font-medium text-[var(--accent-strong)]">CLEAN SPACE · Астана</p>
          <h2 className="mt-2 text-xl font-semibold">Рассчитайте стоимость уборки за минуту</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Выберите услугу, укажите площадь и получите предварительный расчёт. Заявка не является подтверждённым бронированием.
          </p>
          <button
            type="button"
            onClick={onCalculate}
            className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white transition hover:brightness-105"
          >
            Рассчитать стоимость уборки
          </button>
        </div>
      </div>
    </section>
  );
}
