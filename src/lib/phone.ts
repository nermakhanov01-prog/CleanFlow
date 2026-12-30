export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function normalizePhone(value: string): string | null {
  let digits = digitsOnly(value);
  if (digits.startsWith("8") && digits.length === 11) {
    digits = `7${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    digits = `7${digits}`;
  }
  if (!/^7\d{10}$/.test(digits)) {
    return null;
  }
  return `+${digits}`;
}

export function formatPhoneMask(value: string): string {
  const normalized = normalizePhone(value);
  const digits = digitsOnly(normalized ?? value);
  const local = digits.startsWith("7") ? digits.slice(1) : digits;
  const parts = [
    local.slice(0, 3),
    local.slice(3, 6),
    local.slice(6, 8),
    local.slice(8, 10),
  ];
  let result = "+7";
  if (parts[0]) result += ` (${parts[0]}`;
  if (parts[0]?.length === 3) result += ")";
  if (parts[1]) result += ` ${parts[1]}`;
  if (parts[2]) result += `-${parts[2]}`;
  if (parts[3]) result += `-${parts[3]}`;
  return result;
}

export function isValidKzPhone(value: string): boolean {
  return normalizePhone(value) !== null;
}
