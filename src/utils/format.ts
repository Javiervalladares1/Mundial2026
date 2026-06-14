/** Small display helpers shared across pages. */

export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function pct(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

/** Probability 0-1 to a percent string. */
export function prob(value: number, decimals = 0): string {
  return pct(value * 100, decimals);
}
