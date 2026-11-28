// Default household figures and the category catalogue for 50/30/20 Budget Coach.
// All figures are editable in the app; nothing here is fetched from anywhere.
export const DEFAULTS = {
  income: 4800,
  rent: 1450,
  groceries: 620,
  utilities: 310,
  transport: 280,
  fun: 540,
  subs: 86,
  other: 210,
};

// Each spending category belongs to one 50/30/20 bucket and carries a short coach tip.
export const CATEGORIES = [
  { key: 'rent', label: 'Rent / mortgage', bucket: 'needs', tip: 'Housing is the biggest lever: every $100 off rent frees $100 for savings.' },
  { key: 'groceries', label: 'Groceries', bucket: 'needs', tip: 'Meal-plan the week and shop once: households typically cut 10–15% this way.' },
  { key: 'utilities', label: 'Utilities & bills', bucket: 'needs', tip: 'Compare energy and phone plans once a year; loyalty rarely pays.' },
  { key: 'transport', label: 'Transport', bucket: 'needs', tip: 'One shared ride or bus pass a week can shave $40–$60 a month.' },
  { key: 'fun', label: 'Dining out & fun', bucket: 'wants', tip: 'Cap dining out to a weekly envelope instead of cutting it to zero.' },
  { key: 'subs', label: 'Subscriptions', bucket: 'wants', tip: 'Audit subscriptions quarterly: the average household pays for 2–3 it never opens.' },
  { key: 'other', label: 'Other spending', bucket: 'wants', tip: 'A 24-hour pause before non-essential buys kills most impulse spending.' },
];

export const BUCKETS = {
  needs: { label: 'Needs', pct: 50, color: '#2f7d5b' },
  wants: { label: 'Wants', pct: 30, color: '#c98a2e' },
  save: { label: 'Savings', pct: 20, color: '#2b6cb0' },
};

export const DEFAULT_GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 6000, saved: 2400, monthly: 300 },
  { id: 'holiday', name: 'Family holiday', target: 2400, saved: 850, monthly: 180 },
  { id: 'fridge', name: 'New fridge', target: 900, saved: 320, monthly: 120 },
];

export const SCENARIOS = [
  {
    id: 'raise', title: 'Pay raise +$400/mo',
    text: 'A $400 monthly raise lands. The Coach splits the extra three ways before lifestyle creep eats it.',
    incomeDelta: 400, billDelta: 0, cutDelta: 0,
  },
  {
    id: 'bill', title: 'New bill +$180/mo',
    text: 'A new $180 monthly bill arrives (car insurance, childcare). See which bucket absorbs it without breaking savings.',
    incomeDelta: 0, billDelta: 180, cutDelta: 0,
  },
  {
    id: 'cut', title: 'Cut dining out by $200',
    text: 'Cooking at home four extra nights a month frees $200. Watch the savings goal finish line move closer.',
    incomeDelta: 0, billDelta: 0, cutDelta: 200,
  },
];
