/** Clinic schedule: Monday to Saturday, 9:00 AM - 5:00 PM, closed for lunch 12:00 - 1:00 PM. */
export const CLINIC_HOURS = {
  open: 9,
  close: 17,
  lunchStart: 12,
  lunchEnd: 13,
  slotMinutes: 30,
} as const;

export const MAX_ADVANCE_DAYS = 90;

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

/** Parses "YYYY-MM-DD" as a local date (avoids UTC off-by-one bugs). */
export function parseLocalDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

export function isSunday(dateStr: string): boolean {
  return parseLocalDate(dateStr).getDay() === 0;
}

export function isValidDateStr(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseLocalDate(s).getTime());
}

/** All bookable start times in a day, e.g. ["09:00", "09:30", ...]. */
export function generateTimeSlots(): string[] {
  const { open, close, lunchStart, lunchEnd, slotMinutes } = CLINIC_HOURS;
  const slots: string[] = [];
  for (let m = open * 60; m < close * 60; m += slotMinutes) {
    if (m >= lunchStart * 60 && m < lunchEnd * 60) continue;
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${suffix}`;
}

export function formatDate(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString('en-PH', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isPastSlot(dateStr: string, time: string): boolean {
  const [h, m] = time.split(':').map(Number);
  const d = parseLocalDate(dateStr);
  d.setHours(h, m, 0, 0);
  return d.getTime() <= Date.now();
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(amount);
}
