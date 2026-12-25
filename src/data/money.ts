import { TODAY } from './sample';
import type { Transaction } from './types';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function money(n: number): string {
  const [whole, cents] = Math.abs(n).toFixed(2).split('.');
  return `${n < 0 ? '−' : ''}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

export const sum = (list: Transaction[]) => Math.round(list.reduce((t, x) => t + x.amount, 0) * 100) / 100;

const utc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
export const daysAgo = (date: string) => Math.round((utc(TODAY).getTime() - utc(date).getTime()) / 86400000);
export const weekday = (date: string) => utc(date).getUTCDay();

export const shortDate = (date: string) => `${MONTHS[utc(date).getUTCMonth()]} ${utc(date).getUTCDate()}`;
export const longDate = (date: string) => `${DAYS[weekday(date)]}, ${shortDate(date)}`;

/** "Today", "Yesterday", "Mon", then "Dec 12". */
export function when(date: string): string {
  const n = daysAgo(date);
  if (n === 0) return 'Today';
  if (n === 1) return 'Yesterday';
  return n < 7 ? DAYS[weekday(date)] : shortDate(date);
}

export function whenLong(t: Transaction): string {
  const n = daysAgo(t.date);
  if (n > 1) return longDate(t.date);
  const day = n === 0 ? 'Today' : 'Yesterday';
  if (!t.datetime) return day;
  const [h, m] = t.datetime.split('T')[1].split(':').map(Number);
  return `${day}, ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Spending for days 1-7, 8-14, 15-21, 22-28 and 29 onwards. */
export function byWeek(list: Transaction[]): number[] {
  const weeks = [0, 0, 0, 0, 0];
  for (const t of list) weeks[Math.min(4, Math.floor((utc(t.date).getUTCDate() - 1) / 7))] += t.amount;
  return weeks;
}

export type Category = 'Pokémon cards' | 'Food' | 'Shopping' | 'Bills' | 'Gas and rides' | 'Fun' | 'Health';

export function categoryOf(t: Transaction): Category {
  if (/pok[eé]mon/i.test(t.name)) return 'Pokémon cards';
  switch (t.personal_finance_category.primary) {
    case 'FOOD_AND_DRINK':
      return 'Food';
    case 'RENT_AND_UTILITIES':
      return 'Bills';
    case 'TRANSPORTATION':
      return 'Gas and rides';
    case 'ENTERTAINMENT':
      return 'Fun';
    case 'PERSONAL_CARE':
    case 'MEDICAL':
      return 'Health';
    default:
      return 'Shopping';
  }
}

export function byCategory(list: Transaction[]): { name: Category; amount: number }[] {
  const totals = new Map<Category, number>();
  for (const t of list) totals.set(categoryOf(t), (totals.get(categoryOf(t)) ?? 0) + t.amount);
  return [...totals].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}
