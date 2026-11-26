import clsx, { type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export function startOfDay(d: Date = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function daysBetween(from: Date, to: Date) {
  return Math.round(
    (startOfDay(new Date(to)).getTime() - startOfDay(new Date(from)).getTime()) / 86_400_000
  );
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(d)
  );

export const formatTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(d));

export type MemberStatus = "none" | "active" | "expiring" | "expired";

/** Status from the end date of the member's latest membership. Expiring = within 7 days. */
export function memberStatus(endDate?: Date | string | null): MemberStatus {
  if (!endDate) return "none";
  const left = daysBetween(new Date(), new Date(endDate));
  if (left < 0) return "expired";
  if (left <= 7) return "expiring";
  return "active";
}

/** Normalise an Indian mobile number to its 10 digits. */
export function normalizePhone(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
