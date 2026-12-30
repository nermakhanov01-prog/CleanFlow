export function QuizNavigation({
  step,
  canNext,
  submitting,
  onBack,
  onNext,
}: {
  step: number;
  canNext: boolean;
  submitting?: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mt-4 flex gap-3">
      <button
        type="button"
        onClick={onBack}
        disabled={step === 1 || submitting}
        className="h-12 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold disabled:opacity-40"
      >
        Назад
      </button>
      {step < 5 ? (
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="h-12 flex-1 rounded-2xl bg-[var(--accent)] text-sm font-semibold text-white disabled:opacity-40"
        >
          Далее
        </button>
      ) : null}
    </div>
  );
}
