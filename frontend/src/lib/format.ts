/** Shared display formatting helpers for currency, payment methods, and category labels. */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatMoney(paise: number, opts?: { decimals?: boolean }): string {
  const value = (Number(paise) || 0) / 100;
  const formatted = opts?.decimals === false ? inrWholeFormatter.format(Math.round(value)) : inrFormatter.format(value);
  return `₹${formatted}`;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  upi: "UPI",
  cash: "Cash",
  card: "Card",
  bank_transfer: "Net Banking",
  other: "Other",
};

export function formatPaymentMethod(method?: string): string {
  if (!method) return "—";
  return PAYMENT_METHOD_LABELS[method.toLowerCase()] ?? method;
}

const PRESET_ICON_EMOJI: Record<string, string> = {
  "graduation-cap": "🎓",
  home: "🏠",
  utensils: "🍽️",
  book: "📚",
  bus: "🚌",
  tv: "📺",
  film: "🎬",
  wallet: "👛",
  briefcase: "💼",
  tag: "🏷️",
};

/** Text-safe icon representation for native <select> <option> elements. */
export function categoryIconText(icon?: string): string {
  if (!icon) return "📁";
  return PRESET_ICON_EMOJI[icon] ?? icon;
}
