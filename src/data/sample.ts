import type { Account, Liability, Transaction } from './types';

/** The sample month is fixed, so the app always shows the numbers from the teaser. */
export const TODAY = '2026-12-23';

const account = (id: string, name: string, official_name: string, mask: string, current: number, limit: number | null): Account => ({
  account_id: id,
  name,
  official_name,
  mask,
  type: 'credit',
  subtype: 'credit card',
  balances: { current, limit, iso_currency_code: 'USD' },
});

/** Back of the stack first. */
export const accounts: Account[] = [
  account('amex', 'Amex Gold', 'American Express Gold', '0001', 401.37, null),
  account('discover', 'Discover it', 'Discover it', '0002', 289.74, 6000),
  account('citi', 'Citi', 'Citi Visa Signature', '0003', 180.79, 8000),
  account('chase', 'Freedom Unlimited', 'Chase Freedom Unlimited', '0004', 412.6, 9000),
];

export const liabilities: Liability[] = [
  { account_id: 'amex', next_payment_due_date: '2027-01-09' },
  { account_id: 'discover', next_payment_due_date: '2027-01-12' },
  { account_id: 'citi', next_payment_due_date: '2027-01-15' },
  { account_id: 'chase', next_payment_due_date: '2027-01-04' },
];

type Row = [day: number, accountId: string, name: string, amount: number, primary: string, detailed: string, time?: string];

const FOOD = 'FOOD_AND_DRINK';
const SHOP = 'GENERAL_MERCHANDISE';
const HOBBY = 'GENERAL_MERCHANDISE_OTHER_GENERAL_MERCHANDISE';
const BILLS = 'RENT_AND_UTILITIES';
const RIDES = 'TRANSPORTATION';
const FUN = 'ENTERTAINMENT';

// December adds up to $1,284.50, with $412.60 on Chase and $858.39 on Pokémon cards and food.
const rows: Row[] = [
  [23, 'amex', 'Coffee Shop', 6.75, FOOD, 'FOOD_AND_DRINK_COFFEE'],
  [23, 'amex', 'Groceries', 38.42, FOOD, 'FOOD_AND_DRINK_GROCERIES'],
  [23, 'chase', 'Movie Night', 18.4, FUN, 'ENTERTAINMENT_TV_AND_MOVIES', '19:42'],
  [22, 'chase', 'Ride Home', 23.18, RIDES, 'TRANSPORTATION_TAXIS_AND_RIDE_SHARES'],
  [22, 'citi', 'Salad Bar', 16.9, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [22, 'discover', 'Pokémon Booster Box', 161.64, SHOP, HOBBY],
  [21, 'discover', 'Bookstore', 21.34, SHOP, 'GENERAL_MERCHANDISE_BOOKSTORES_AND_NEWSSTANDS'],
  [21, 'amex', 'Lunch Spot', 14.2, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [21, 'chase', 'Phone Bill', 45, BILLS, 'RENT_AND_UTILITIES_TELEPHONE'],
  [21, 'chase', 'Gas Station', 26.82, RIDES, 'TRANSPORTATION_GAS'],
  [20, 'citi', 'Pharmacy', 12.6, SHOP, 'GENERAL_MERCHANDISE_OTHER_GENERAL_MERCHANDISE'],
  [18, 'citi', 'Coffee Shop', 5.9, FOOD, 'FOOD_AND_DRINK_COFFEE'],
  [17, 'amex', 'Pokémon Trainer Box', 54.99, SHOP, HOBBY],
  [17, 'amex', 'Groceries', 61.18, FOOD, 'FOOD_AND_DRINK_GROCERIES'],
  [16, 'chase', 'Pokémon Singles', 32.4, SHOP, HOBBY],
  [15, 'discover', 'Bakery', 12.35, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [14, 'amex', 'Winter Jacket', 71.53, SHOP, 'GENERAL_MERCHANDISE_CLOTHING_AND_ACCESSORIES'],
  [13, 'chase', 'Electric Bill', 74.3, BILLS, 'RENT_AND_UTILITIES_GAS_AND_ELECTRICITY'],
  [12, 'amex', 'Dinner Out', 52.6, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [12, 'chase', 'Gas Station', 31.05, RIDES, 'TRANSPORTATION_GAS'],
  [11, 'discover', 'Pizza Night', 28.6, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [10, 'chase', 'Pokémon Card Sleeves', 42.05, SHOP, HOBBY],
  [9, 'citi', 'Groceries', 72.44, FOOD, 'FOOD_AND_DRINK_GROCERIES'],
  [8, 'discover', 'Pokémon Booster Bundle', 53.82, SHOP, HOBBY],
  [6, 'amex', 'Dinner Out', 47.85, FOOD, 'FOOD_AND_DRINK_RESTAURANT'],
  [5, 'chase', 'Streaming', 15.49, FUN, 'ENTERTAINMENT_TV_AND_MOVIES'],
  [4, 'chase', 'Pokémon Elite Box', 64.5, SHOP, HOBBY],
  [3, 'citi', 'Pokémon Tin', 37.95, SHOP, HOBBY],
  [3, 'discover', 'Music', 11.99, FUN, 'ENTERTAINMENT_MUSIC_AND_AUDIO'],
  [2, 'amex', 'Groceries', 53.85, FOOD, 'FOOD_AND_DRINK_GROCERIES'],
  [2, 'chase', 'Gas Station', 39.41, RIDES, 'TRANSPORTATION_GAS'],
  [1, 'citi', 'Gym Membership', 35, 'PERSONAL_CARE', 'PERSONAL_CARE_GYMS_AND_FITNESS_CENTERS'],
];

export const transactions: Transaction[] = rows.map(([day, account_id, name, amount, primary, detailed, time], i) => {
  const date = `2026-12-${String(day).padStart(2, '0')}`;
  return {
    transaction_id: `sample-${i}`,
    account_id,
    amount,
    iso_currency_code: 'USD',
    date,
    datetime: time ? `${date}T${time}:00` : null,
    name,
    merchant_name: name,
    pending: false,
    personal_finance_category: { primary, detailed },
  };
});

/** Totals for January to November. December comes from the transactions. */
export const earlierMonths = [1135, 1006, 1297, 1200, 1070, 1460, 1622, 1362, 1135, 1233, 1116];
