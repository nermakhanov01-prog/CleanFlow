export function QuizProgress({ step }: { step: number }) {
  const percent = (step / 5) * 100;
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-[var(--muted)]">
        <span>Шаг {step} из 5</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
