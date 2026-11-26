// Chart builders — pure SVG strings, no libraries, no network.
// Every chart draws from the embedded dataset in data.js.

const TEAL = "#0e7c6b";
const AMBER = "#e9a13b";
const RED = "#d94f30";
const INK = "#0e2a33";
const GRID = "#e3dcc9";
const AXIS_TEXT = "#5c6b6e";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  let step = mag;
  if (step0 / mag >= 5) step = 5 * mag;
  else if (step0 / mag >= 2) step = 2 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { lo, hi, ticks };
}

function fmtTick(v) {
  if (Math.abs(v) >= 1000) return v.toLocaleString("en-US");
  if (Number.isInteger(v)) return String(v);
  return String(Math.round(v * 100) / 100);
}

// Line chart with one or two series. series: [{label, color, values:[...]}]
export function lineChart({ labels, series, width = 640, height = 280, yLabel = "", zeroLine = false }) {
  const padL = 52, padR = 14, padT = 14, padB = 30;
  const plotW = width - padL - padR, plotH = height - padT - padB;
  let min = Infinity, max = -Infinity;
  for (const s of series) for (const v of s.values) { if (v < min) min = v; if (v > max) max = v; }
  if (zeroLine) { min = Math.min(min, 0); max = Math.max(max, 0); }
  const { lo, hi, ticks } = niceTicks(min, max, 4);
  const x = (i) => padL + (labels.length === 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW);
  const y = (v) => padT + plotH - ((v - lo) / (hi - lo)) * plotH;
  let out = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(yLabel || "line chart")}">`;
  for (const t of ticks) {
    out += `<line x1="${padL}" y1="${y(t)}" x2="${width - padR}" y2="${y(t)}" stroke="${GRID}" stroke-width="1"/>`;
    out += `<text x="${padL - 7}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${AXIS_TEXT}">${esc(fmtTick(t))}</text>`;
  }
  if (zeroLine && lo < 0 && hi > 0) {
    out += `<line x1="${padL}" y1="${y(0)}" x2="${width - padR}" y2="${y(0)}" stroke="#9b8f6e" stroke-width="1.2"/>`;
  }
  labels.forEach((lab, i) => {
    out += `<text x="${x(i)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="${AXIS_TEXT}">${esc(lab)}</text>`;
  });
  for (const s of series) {
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    out += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.values.forEach((v, i) => {
      out += `<circle cx="${x(i)}" cy="${y(v)}" r="3.4" fill="${s.color}"><title>${esc(s.label)} ${esc(labels[i])}: ${esc(fmtTick(v))}</title></circle>`;
    });
    const last = s.values[s.values.length - 1];
    out += `<text x="${x(s.values.length - 1) - 4}" y="${y(last) - 9}" text-anchor="end" font-size="12" font-weight="700" fill="${s.color}">${esc(fmtTick(last))}</text>`;
  }
  out += "</svg>";
  return out;
}

// Vertical bar chart. values may be negative (bars drawn from zero).
export function barChart({ labels, values, color = TEAL, width = 640, height = 260, highlightLast = true }) {
  const padL = 52, padR = 14, padT = 16, padB = 30;
  const plotW = width - padL - padR, plotH = height - padT - padB;
  let min = Math.min(0, ...values), max = Math.max(0, ...values);
  const { lo, hi, ticks } = niceTicks(min, max, 4);
  const y = (v) => padT + plotH - ((v - lo) / (hi - lo)) * plotH;
  const slot = plotW / values.length;
  const barW = Math.min(44, slot * 0.62);
  let out = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="bar chart">`;
  for (const t of ticks) {
    out += `<line x1="${padL}" y1="${y(t)}" x2="${width - padR}" y2="${y(t)}" stroke="${GRID}" stroke-width="1"/>`;
    out += `<text x="${padL - 7}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${AXIS_TEXT}">${esc(fmtTick(t))}</text>`;
  }
  values.forEach((v, i) => {
    const cx = padL + slot * i + slot / 2;
    const top = y(Math.max(v, 0)), bottom = y(Math.min(v, 0));
    const fill = highlightLast && i === values.length - 1 ? AMBER : (v < 0 ? RED : color);
    out += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW}" height="${Math.max(1, bottom - top).toFixed(1)}" rx="3" fill="${fill}"><title>${esc(labels[i])}: ${esc(fmtTick(v))}</title></rect>`;
    out += `<text x="${cx}" y="${height - 8}" text-anchor="middle" font-size="11" fill="${AXIS_TEXT}">${esc(labels[i])}</text>`;
  });
  out += "</svg>";
  return out;
}

// Tiny sparkline for KPI cards.
export function sparkline(values, color = TEAL, width = 150, height = 34) {
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const px = 3 + (i / (values.length - 1)) * (width - 6);
    const py = 3 + (1 - (v - min) / span) * (height - 6);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");
  const last = pts.split(" ").pop().split(",");
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/></svg>`;
}

// Horizontal bar chart for ranked lists (provinces). rows: [{label, value, note}]
export function hBarChart({ rows, width = 640, barH = 20, gap = 8, color = TEAL, valueFmt = (v) => fmtTick(v) }) {
  const labelW = 150, valueW = 86;
  const plotW = width - labelW - valueW;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const height = rows.length * (barH + gap) + 6;
  let out = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="ranked bar chart">`;
  rows.forEach((r, i) => {
    const yTop = 3 + i * (barH + gap);
    const w = Math.max(2, (r.value / max) * plotW);
    out += `<text x="${labelW - 8}" y="${yTop + barH - 6}" text-anchor="end" font-size="12" fill="${INK}">${esc(r.label)}</text>`;
    out += `<rect x="${labelW}" y="${yTop}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${r.color || color}"><title>${esc(r.label)}: ${esc(valueFmt(r.value))}</title></rect>`;
    out += `<text x="${labelW + w + 7}" y="${yTop + barH - 6}" font-size="12" font-weight="700" fill="${INK}">${esc(valueFmt(r.value))}</text>`;
  });
  out += "</svg>";
  return out;
}

// Donut chart for shares. slices: [{label, value, color}]
export function donutChart({ slices, size = 210, centerTop = "", centerBottom = "" }) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 8, inner = r * 0.58;
  let angle = -Math.PI / 2;
  let out = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="share chart">`;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    const a0 = angle, a1 = angle + sweep;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    const large = sweep > Math.PI ? 1 : 0;
    out += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${esc(s.label)}: ${esc(fmtTick(s.value))}%</title></path>`;
    angle = a1;
  }
  if (centerTop) out += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}" font-family="Georgia, serif">${esc(centerTop)}</text>`;
  if (centerBottom) out += `<text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="11" fill="${AXIS_TEXT}">${esc(centerBottom)}</text>`;
  out += "</svg>";
  return out;
}

export const CHART_COLORS = { TEAL, AMBER, RED, INK };
