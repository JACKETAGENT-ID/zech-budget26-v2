# 50/30/20 Budget Coach

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/zech-budget26-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/zech-budget26-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)


A rule-based household budget coach built around the 50/30/20 rule: half your
take-home pay for needs, 30% for wants, 20% for savings and extra debt payoff.
Type your real numbers and the Coach splits them, checks your spending against
the rule, and tells you exactly what to move — biggest saving first.

## What the site does

- **Coach (home)** — enter monthly take-home pay and spending; see the
  50/30/20 donut split, a verdict (on track / over budget), bucket bars and a
  per-category table against the rule, plus three ranked money-saving moves.
- **Plan Builder** — drag sliders to set your own split (they always add up to
  100%); every category gets a priced monthly cap you can fine-tune, and the
  plan can be saved on the device.
- **Savings Goals** — three goals with progress bars and finish dates
  (emergency fund, family holiday, new fridge); add a monthly contribution or
  create a new goal.
- **What-If** — three ready scenarios (pay raise, new bill, cutting dining out)
  plus a custom scenario builder, each showing the new split before it happens.
- **Guide** — the rule explained plainly, when to bend it, and FAQs.

Everything runs locally in the browser from static files; figures are stored
only in the browser's localStorage on the visitor's own device. No accounts,
no server, no network requests.

## Layout

- `app/index.html` — the five sections, reached by hash links in the nav
- `app/style.css` — all styling, including the phone layout
- `app/data.js` — default figures, categories, goals and scenarios
- `app/coach.js` — the budget math: split, verdict, moves, goals, scenarios
- `app/charts.js` — the SVG donut and bucket bars
- `app/main.js` — routing and all UI wiring
- `main.ts` — hands `app/` and `screenshots/` to `/output` with dossier.json
- `screenshots/` — four real browser renders of the site (desktop + phone)
