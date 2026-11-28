// Budget math for 50/30/20 Budget Coach: the split, the verdict, the coach's
// ranked moves, plan pricing and what-if arithmetic. No network, no storage
// beyond the browser's localStorage for the user's own figures.
import { BUCKETS, CATEGORIES, DEFAULTS, DEFAULT_GOALS, SCENARIOS } from './data.js';

export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

export function loadState() {
  try {
    const raw = localStorage.getItem('budget-coach-state');
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (_) { /* private mode: fall back to defaults */ }
  return { ...DEFAULTS };
}

export function saveState(state) {
  try { localStorage.setItem('budget-coach-state', JSON.stringify(state)); } catch (_) { /* ignore */ }
}

// Sum spending per bucket from the state object.
export function bucketTotals(state) {
  const totals = { needs: 0, wants: 0, save: 0 };
  for (const cat of CATEGORIES) totals[cat.bucket] += Number(state[cat.key]) || 0;
  totals.save = state.income - totals.needs - totals.wants;
  return totals;
}

export function allowances(income) {
  return {
    needs: income * BUCKETS.needs.pct / 100,
    wants: income * BUCKETS.wants.pct / 100,
    save: income * BUCKETS.save.pct / 100,
  };
}

// One-line verdict: on track, or which bucket is over and by how much.
export function verdictText(state) {
  const spent = bucketTotals(state);
  const allow = allowances(state.income);
  const overNeeds = spent.needs - allow.needs;
  const overWants = spent.wants - allow.wants;
  if (state.income <= 0) return { cls: 'warn', text: 'Enter your monthly take-home pay above and the Coach will split it for you.' };
  if (overNeeds <= 0 && overWants <= 0) {
    return { cls: 'good', text: `On track! Needs are ${money(spent.needs)} of ${money(allow.needs)} allowed, wants ${money(spent.wants)} of ${money(allow.wants)}, and you keep ${money(spent.save)} — ${money(spent.save - allow.save)} above the 20% savings target.` };
  }
  const parts = [];
  if (overNeeds > 0) parts.push(`needs are ${money(overNeeds)} over the 50% line`);
  if (overWants > 0) parts.push(`wants are ${money(overWants)} over the 30% line`);
  return { cls: 'warn', text: `Over budget: ${parts.join(' and ')}. Your savings bucket shrinks to ${money(Math.max(spent.save, 0))} — the moves below fix the biggest gap first.` };
}

// Ranked money-saving moves: the three categories furthest over their fair share
// of their bucket (fair share = the category's weight inside its bucket).
export function coachMoves(state) {
  const allow = allowances(state.income);
  const scored = CATEGORIES.map((cat) => {
    const bucketCats = CATEGORIES.filter((c) => c.bucket === cat.bucket);
    const bucketTotal = bucketCats.reduce((s, c) => s + (Number(state[c.key]) || 0), 0);
    const weight = bucketTotal > 0 ? (Number(state[cat.key]) || 0) / bucketTotal : 1 / bucketCats.length;
    const fair = allow[cat.bucket] * weight;
    return { cat, over: (Number(state[cat.key]) || 0) - fair, fair };
  }).sort((a, b) => b.over - a.over).slice(0, 3);
  return scored;
}

// Months until a goal is reached at its monthly contribution.
export function monthsToGoal(goal) {
  const remaining = Math.max(goal.target - goal.saved, 0);
  if (remaining <= 0) return 0;
  if (!goal.monthly || goal.monthly <= 0) return Infinity;
  return Math.ceil(remaining / goal.monthly);
}

export function goalEtaText(goal) {
  const months = monthsToGoal(goal);
  if (months === 0) return 'Goal reached — time to celebrate, then set the next one.';
  if (!Number.isFinite(months)) return 'Add a monthly contribution to set a finish date.';
  const done = new Date();
  done.setMonth(done.getMonth() + months);
  const label = done.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return `Done in about ${months} month${months === 1 ? '' : 's'} — around ${label}.`;
}

// Apply a what-if scenario to the current state and return the new split.
export function applyScenario(state, scenario) {
  const income = Math.max((state.income || 0) + (scenario.incomeDelta || 0), 0);
  const needs = bucketTotals(state).needs + (scenario.billDelta || 0);
  const wants = Math.max(bucketTotals(state).wants - (scenario.cutDelta || 0), 0);
  const save = income - needs - wants;
  return { income, needs, wants, save };
}

export { DEFAULT_GOALS, SCENARIOS };
