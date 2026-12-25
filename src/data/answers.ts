import { accounts, liabilities, TODAY } from './sample';
import { byCategory, categoryOf, money, shortDate, sum } from './money';
import type { Transaction } from './types';

export type Answer = {
  /** Words between ** are bold. */
  text: string;
  bars?: { name: string; amount: number }[];
  list?: Transaction[];
};

export const suggestions = ['Where is my money going?', 'Am I on track this month?', 'When is my next payment due?', 'What did I spend on food?'];

const top = (list: Transaction[], n: number) => [...list].sort((a, b) => b.amount - a.amount).slice(0, n).sort((a, b) => b.date.localeCompare(a.date));

/** Works the answers out from the purchases. A live AI can replace this one function later. */
export function answer(question: string, transactions: Transaction[], budget: number): Answer {
  const q = question.toLowerCase();
  const total = sum(transactions);

  if (/thank/.test(q)) return { text: 'Of course!' };
  if (/^(hi|hey|hello)\b/.test(q)) return { text: 'Hi! Ask me where your money is going, or when a card is due.' };

  const card = accounts.find((a) => q.includes(a.account_id) || q.includes(a.name.toLowerCase()));

  if (/\bdue\b|payment|pay\b/.test(q)) {
    const next = card
      ? liabilities.find((l) => l.account_id === card.account_id)!
      : [...liabilities].sort((a, b) => a.next_payment_due_date.localeCompare(b.next_payment_due_date))[0];
    const a = accounts.find((x) => x.account_id === next.account_id)!;
    const spent = sum(transactions.filter((t) => t.account_id === a.account_id));
    return { text: `${card ? 'Your' : 'Next up is your'} **${a.name}**, due **${shortDate(next.next_payment_due_date)}**. You’ve spent **${money(spent)}** on it this month.` };
  }
  if (card) {
    const list = transactions.filter((t) => t.account_id === card.account_id);
    return {
      text: `You’ve spent **${money(sum(list))}** on your **${card.name}** this month.`,
      bars: byCategory(list).slice(0, 2),
      list: top(list, 4),
    };
  }
  if (/track|budget|left|afford|can i spend/.test(q)) {
    const left = budget - total;
    const days = 31 - Number(TODAY.slice(8)) + 1;
    return left >= 0
      ? { text: `Yes. You’ve spent **${money(total)}** of your **${money(budget)}** budget. That leaves **${money(left)}**, about **${money(left / days)}** a day.` }
      : { text: `You’re **${money(-left)}** over your **${money(budget)}** budget this month.` };
  }
  if (/pok[eé]mon/.test(q) || /food|eat|grocer|restaurant|coffee/.test(q)) {
    const name = /pok[eé]mon/.test(q) ? 'Pokémon cards' : 'Food';
    const list = transactions.filter((t) => categoryOf(t) === name);
    return { text: `You’ve spent **${money(sum(list))}** on **${name === 'Food' ? 'food' : name}** this month.`, list: top(list, 4) };
  }
  if (/where|going|spend|spent|most|category|categories/.test(q)) {
    const [a, b] = byCategory(transactions);
    const pick = (name: string) => top(transactions.filter((t) => categoryOf(t) === name), 2);
    const lower = (s: string) => (s === 'Pokémon cards' ? s : s.toLowerCase());
    return {
      text: `Mostly **${lower(a.name)}** and **${lower(b.name)}.**\nTogether that’s **${money(a.amount + b.amount)}** this month.`,
      bars: [a, b],
      list: [...pick(a.name), ...pick(b.name)].sort((x, y) => y.date.localeCompare(x.date)),
    };
  }
  return { text: 'I can’t answer that one yet. Try asking where your money is going, or when a card is due.' };
}

