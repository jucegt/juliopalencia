import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { locale } from '@src/i18n/config';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const monthYearFormat = new Intl.DateTimeFormat(locale === 'en' ? 'en' : 'es-GT', {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const postDateFormat = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-GT', {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMonthYear(date: string) {
  return monthYearFormat.format(new Date(date));
}

export function formatPostDate(date: string) {
  return postDateFormat.format(new Date(date));
}

export function transitionName(prefix: string, id: string) {
  const key = id.replace(/[^a-z0-9-]/gi, (character) => `_${character.charCodeAt(0).toString(16)}_`);
  return `${prefix}${key}`;
}

export function postTransitionName(pathname: string) {
  return transitionName("post", pathname.replace(/\/$/, ""));
}
