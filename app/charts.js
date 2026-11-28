// SVG chart helpers for 50/30/20 Budget Coach: a donut for the split and
// horizontal bars for bucket spending. Pure string-built SVG, no libraries.
import { BUCKETS } from './data.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

// Draw a donut of the three bucket amounts into an <svg> element.
export function drawDonut(svg, amounts) {
  const total = amounts.needs + amounts.wants + amounts.save;
  if (total <= 0) { svg.innerHTML = ''; return; }
  const cx = 100, cy = 100, rOuter = 96, rInner = 62;
  let angle = 0;
  let out = '';
  for (const key of ['needs', 'wants', 'save']) {
    const share = amounts[key] / total;
    const sweep = share * 360;
    if (sweep <= 0) continue;
    // Leave a 2-degree gap between slices so the chart reads cleanly.
    const end = angle + Math.max(sweep - 2, 0.5);
    out += `<path d="${arcPath(cx, cy, rOuter, rInner, angle, end)}" fill="${BUCKETS[key].color}"><title>${BUCKETS[key].label}: $${Math.round(amounts[key])}</title></path>`;
    angle += sweep;
  }
  svg.innerHTML = out;
}

// Render one horizontal bar row per bucket: spent vs the rule's allowance.
export function bucketBarRow(bucketKey, spent, allowed, income) {
  const pctOfIncome = income > 0 ? Math.round((spent / income) * 100) : 0;
  const width = allowed > 0 ? Math.min(Math.round((spent / allowed) * 100), 100) : 0;
  const over = spent > allowed;
  const cls = over ? 'over' : bucketKey;
  return `<div class="bucket-row">
    <span><strong>${BUCKETS[bucketKey].label}</strong> · ${pctOfIncome}%</span>
    <span class="bar-track"><span class="bar-fill ${cls}" style="width:${width}%"></span></span>
    <span>$${Math.round(spent).toLocaleString('en-US')} of $${Math.round(allowed).toLocaleString('en-US')} allowed</span>
  </div>`;
}
