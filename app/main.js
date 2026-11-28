// UI wiring for 50/30/20 Budget Coach: hash routing, the home Coach view,
// the Plan Builder sliders, Savings Goals and What-If scenarios.
import { BUCKETS, CATEGORIES, DEFAULT_GOALS, SCENARIOS } from './data.js';
import { drawDonut, bucketBarRow } from './charts.js';
import {
  money, loadState, saveState, bucketTotals, allowances,
  verdictText, coachMoves, monthsToGoal, goalEtaText, applyScenario,
} from './coach.js';

const $ = (id) => document.getElementById(id);
const state = loadState();
let goals = loadGoals();
let split = { needs: 50, wants: 30, save: 20 };

function loadGoals() {
  try {
    const raw = localStorage.getItem('budget-coach-goals');
    if (raw) return JSON.parse(raw);
  } catch (_) { /* fall back to defaults */ }
  return DEFAULT_GOALS.map((g) => ({ ...g }));
}
function saveGoals() {
  try { localStorage.setItem('budget-coach-goals', JSON.stringify(goals)); } catch (_) { /* ignore */ }
}

// ---------- Routing ----------
const ROUTES = { '': 'home', home: 'home', plan: 'plan', goals: 'goals', whatif: 'whatif', guide: 'guide' };
function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[hash] || 'home';
}
function showRoute() {
  const route = currentRoute();
  for (const key of Object.values(ROUTES)) {
    const el = $('view-' + key);
    if (el) el.hidden = key !== route;
  }
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  if (route === 'plan') renderPlan();
  if (route === 'goals') renderGoals();
  if (route === 'whatif') renderScenarios();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', showRoute);

// ---------- Home / Coach ----------
const INPUT_KEYS = ['income', 'rent', 'groceries', 'utilities', 'transport', 'fun', 'subs', 'other'];
function readInputs() {
  for (const key of INPUT_KEYS) {
    const el = $(key + 'Input');
    if (el) state[key] = Math.max(Number(el.value) || 0, 0);
  }
  saveState(state);
}

function renderHome() {
  const spent = bucketTotals(state);
  const allow = allowances(state.income);
  $('heroIncomeLabel').textContent = `${money(state.income)} / month`;
  $('donutTotal').textContent = money(state.income);
  drawDonut($('donut'), allow);
  $('legendNeeds').textContent = money(allow.needs);
  $('legendWants').textContent = money(allow.wants);
  $('legendSave').textContent = money(allow.save);

  const v = verdictText(state);
  const verdict = $('verdict');
  verdict.className = 'verdict ' + v.cls;
  verdict.textContent = v.text;

  $('bucketBars').innerHTML =
    bucketBarRow('needs', spent.needs, allow.needs, state.income) +
    bucketBarRow('wants', spent.wants, allow.wants, state.income) +
    bucketBarRow('save', Math.max(spent.save, 0), allow.save, state.income);

  $('spendRows').innerHTML = CATEGORIES.map((cat) => {
    const spentCat = Number(state[cat.key]) || 0;
    const bucketCats = CATEGORIES.filter((c) => c.bucket === cat.bucket);
    const bucketTotal = bucketCats.reduce((s, c) => s + (Number(state[c.key]) || 0), 0);
    const weight = bucketTotal > 0 ? spentCat / bucketTotal : 1 / bucketCats.length;
    const fair = allow[cat.bucket] * weight;
    const diff = spentCat - fair;
    const diffCell = diff > 0.5
      ? `<td class="num over">+${money(diff)} over</td>`
      : `<td class="num under">${money(-diff)} under</td>`;
    return `<tr><td>${cat.label}</td><td>${BUCKETS[cat.bucket].label}</td><td class="num">${money(spentCat)}</td><td class="num">${money(fair)}</td>${diffCell}</tr>`;
  }).join('');

  const moves = coachMoves(state);
  $('coachMoves').innerHTML = moves.map((m, i) => {
    const save = Math.max(Math.round(m.over), 0);
    return `<li><strong>Move ${i + 1} — ${m.cat.label}:</strong> trim ${money(save)} toward its fair share of ${money(m.fair)}. ${m.cat.tip}</li>`;
  }).join('');
}

// ---------- Plan Builder ----------
function renderPlan() {
  const income = state.income || 0;
  $('outNeeds').textContent = split.needs + '%';
  $('outWants').textContent = split.wants + '%';
  $('outSave').textContent = split.save + '%';
  $('sliderNeeds').value = split.needs;
  $('sliderWants').value = split.wants;
  $('sliderSave').value = split.save;
  const amounts = {
    needs: income * split.needs / 100,
    wants: income * split.wants / 100,
    save: income * split.save / 100,
  };
  $('planTotals').innerHTML =
    `<div class="plan-total needs">Needs ${split.needs}%<strong>${money(amounts.needs)}</strong></div>` +
    `<div class="plan-total wants">Wants ${split.wants}%<strong>${money(amounts.wants)}</strong></div>` +
    `<div class="plan-total save">Savings ${split.save}%<strong>${money(amounts.save)}</strong></div>`;

  const spent = bucketTotals(state);
  $('planRows').innerHTML = CATEGORIES.map((cat) => {
    const bucketCats = CATEGORIES.filter((c) => c.bucket === cat.bucket);
    const bucketTotal = bucketCats.reduce((s, c) => s + (Number(state[c.key]) || 0), 0);
    const weight = bucketTotal > 0 ? (Number(state[cat.key]) || 0) / bucketTotal : 1 / bucketCats.length;
    const cap = amounts[cat.bucket] * weight;
    return `<tr><td>${cat.label}</td><td>${BUCKETS[cat.bucket].label}</td><td><input type="number" min="0" step="10" value="${Math.round(cap)}" data-cat="${cat.key}" aria-label="Monthly cap for ${cat.label}"></td></tr>`;
  }).join('');
  updatePlanSum();
}

function updatePlanSum() {
  const inputs = [...document.querySelectorAll('#planRows input')];
  const total = inputs.reduce((s, el) => s + (Number(el.value) || 0), 0);
  const el = $('planSum');
  el.textContent = `Planned spending: ${money(total)} of ${money(state.income)} take-home pay — ${money(state.income - total)} left unallocated.`;
  el.classList.toggle('over', total > state.income);
}

function rebalance(changed) {
  // Keep the three sliders adding to 100: the changed slider wins, the other
  // two share the remainder in proportion to their current values.
  const others = ['needs', 'wants', 'save'].filter((k) => k !== changed);
  const rest = 100 - split[changed];
  const sum = split[others[0]] + split[others[1]];
  if (sum <= 0) { split[others[0]] = rest; split[others[1]] = 0; return; }
  split[others[0]] = Math.round((split[others[0]] / sum) * rest);
  split[others[1]] = rest - split[others[0]];
}

// ---------- Savings Goals ----------
function renderGoals() {
  $('goalsMonthly').textContent = money(state.income * split.save / 100);
  const done = goals.filter((g) => g.saved >= g.target).length;
  $('goalsSummaryText').textContent = done > 0
    ? `${done} of ${goals.length} goals already reached. Keep the monthly contributions rolling and the rest follow.`
    : `None reached yet — but at the current pace the first goal lands in about ${Math.min(...goals.map(monthsToGoal).filter(Number.isFinite))} months.`;
  $('goalCards').innerHTML = goals.map((g) => {
    const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
    return `<article class="goal-card">
      <h3>${escapeHtml(g.name)}</h3>
      <p class="goal-amounts">${money(g.saved)} saved of ${money(g.target)} target &middot; ${pct}%</p>
      <div class="goal-progress"><div style="width:${pct}%"></div></div>
      <p class="goal-eta">${goalEtaText(g)}</p>
      <div class="goal-add">
        <label>Add $<input type="number" min="0" step="10" value="${g.monthly}" data-goal="${g.id}" aria-label="Monthly contribution for ${escapeHtml(g.name)}"></label>
        <button class="btn btn-ghost" type="button" data-add="${g.id}">Add this month</button>
      </div>
    </article>`;
  }).join('');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- What-If ----------
function scenarioResultHtml(sc) {
  const r = applyScenario(state, sc);
  const saveDelta = r.save - bucketTotals(state).save;
  const verdict = saveDelta >= 0
    ? `savings grow by <span>${money(saveDelta)}/mo</span>`
    : `savings shrink by <span>${money(-saveDelta)}/mo</span> — cover it from wants first`;
  return `<p class="sc-result">New split: ${money(r.needs)} needs &middot; ${money(r.wants)} wants &middot; ${money(r.save)} savings — ${verdict}.</p>`;
}

function renderScenarios() {
  $('scenarioGrid').innerHTML = SCENARIOS.map((sc) => `<article class="scenario-card">
    <h3>${sc.title}</h3><p>${sc.text}</p>${scenarioResultHtml(sc)}
  </article>`).join('');
}

// ---------- Wire up ----------
for (const key of INPUT_KEYS) {
  const el = $(key + 'Input');
  if (el) {
    el.value = state[key];
    el.addEventListener('input', () => { readInputs(); renderHome(); });
  }
}

for (const key of ['needs', 'wants', 'save']) {
  const slider = $('slider' + key[0].toUpperCase() + key.slice(1));
  slider.addEventListener('input', () => {
    split[key] = Number(slider.value);
    rebalance(key);
    renderPlan();
  });
}
$('savePlanBtn').addEventListener('click', () => {
  try { localStorage.setItem('budget-coach-plan', JSON.stringify(split)); } catch (_) { /* ignore */ }
  $('savedNote').textContent = `Plan saved: ${split.needs}/${split.wants}/${split.save} — the Coach will use it on your next visit.`;
});
$('resetPlanBtn').addEventListener('click', () => {
  split = { needs: 50, wants: 30, save: 20 };
  $('savedNote').textContent = '';
  renderPlan();
});
$('planRows').addEventListener('input', updatePlanSum);

$('goalCards').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (!btn) return;
  const g = goals.find((x) => x.id === btn.dataset.add);
  if (!g) return;
  g.saved = Math.min(g.saved + g.monthly, g.target);
  saveGoals();
  renderGoals();
});
$('goalCards').addEventListener('input', (e) => {
  const input = e.target.closest('[data-goal]');
  if (!input) return;
  const g = goals.find((x) => x.id === input.dataset.goal);
  if (g) { g.monthly = Math.max(Number(input.value) || 0, 0); saveGoals(); renderGoals(); }
});
$('addGoalForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('goalName').value.trim();
  const target = Number($('goalTarget').value) || 0;
  if (!name || target <= 0) return;
  goals.push({
    id: 'g' + Date.now(),
    name,
    target,
    saved: Math.max(Number($('goalSaved').value) || 0, 0),
    monthly: Math.max(Number($('goalMonthly').value) || 0, 0),
  });
  saveGoals();
  e.target.reset();
  $('goalSaved').value = 0;
  $('goalMonthly').value = 100;
  renderGoals();
});

$('customScenarioForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const sc = {
    incomeDelta: Number($('scIncome').value) || 0,
    billDelta: Number($('scBill').value) || 0,
    cutDelta: Number($('scCut').value) || 0,
  };
  const r = applyScenario(state, sc);
  const base = bucketTotals(state);
  $('customResult').innerHTML = `With income ${money(r.income)}: needs ${money(r.needs)}, wants ${money(r.wants)}, savings ${money(r.save)} — ` +
    (r.save >= base.save ? `that is ${money(r.save - base.save)} more savings a month than today.` : `that is ${money(base.save - r.save)} less savings a month than today.`);
});

renderHome();
showRoute();
