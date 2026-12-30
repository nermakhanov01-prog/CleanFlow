export function tiynToKzt(tiyn: number): number {
  return tiyn / 100;
}

export function formatKzt(tiyn: number): string {
  return new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency: "KZT",
    maximumFractionDigits: 0,
  }).format(tiynToKzt(tiyn));
}

export function formatFromPrice(tiyn: number, unitLabel: string): string {
  return `от ${formatKzt(tiyn)}${unitLabel}`;
}
