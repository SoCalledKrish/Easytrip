const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const money = (value: number) => rupees.format(value);

/** "Free", "₹40", "Free to ₹50" or "₹40 to ₹600". */
export function moneyRange(min: number | null, max: number | null, zero = "Free") {
  if (min === null && max === null) return "Not known";
  const low = min ?? max ?? 0;
  const high = max ?? low;
  const lowText = low === 0 ? zero : money(low);
  return low === high ? lowText : `${lowText} to ${money(high)}`;
}

export function duration(minutes: number | null) {
  if (minutes === null) return "Not known";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

export const kilometres = (km: number) => `${Math.round(km)} km`;

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
