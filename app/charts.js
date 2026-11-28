// Hand-rolled SVG charts for DataNusantara. Every chart is a pure function
// from data to an SVG string: no canvas, no library, nothing fetched.

export const TEAL = "#0e7c6b";
export const AMBER = "#e9a13b";
export const RED = "#c2452d";
export const INK = "#0e2a33";
export const SLATE = "#5b7d8a";
export const CHART_COLORS = { TEAL, AMBER, RED, INK, SLATE };

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { ticks, lo, hi };
}

function fmtTick(v) {
  if (Math.abs(v) >= 1000) return v.toLocaleString("en-US");
  if (Number.isInteger(v)) return String(v);
  return String(Math.round(v * 100) / 100);
}

const PAD = { l: 46, r: 14, t: 12, b: 26 };

// Multi-series line chart. series: [{label, color, values[]}], labels: x labels.
export function lineChart({ labels, series, width = 640, height = 280, zeroLine = false }) {
  const all = series.flatMap((s) => s.values);
  let min = Math.min(...all), max = Math.max(...all);
  if (zeroLine) { min = Math.min(min, 0); max = Math.max(max, 0); }
  const { ticks, lo, hi } = niceTicks(min, max, 5);
  const iw = width - PAD.l - PAD.r, ih = height - PAD.t - PAD.b;
  const x = (i) => PAD.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
  const y = (v) => PAD.t + ih - ((v - lo) / (hi - lo)) * ih;
  let out = `<svg viewBox="0 0 ${width} ${height}" role="img" class="chart" preserveAspectRatio="xMidYMid meet">`;
  for (const t of ticks) {
    out += `<line x1="${PAD.l}" y1="${y(t)}" x2="${width - PAD.r}" y2="${y(t)}" class="grid"/>`;
    out += `<text x="${PAD.l - 7}" y="${y(t) + 4}" class="tick" text-anchor="end">${esc(fmtTick(t))}</text>`;
  }
  if (zeroLine && lo < 0 && hi > 0) {
    out += `<line x1="${PAD.l}" y1="${y(0)}" x2="${width - PAD.r}" y2="${y(0)}" class="zero"/>`;
  }
  labels.forEach((lab, i) => {
    out += `<text x="${x(i)}" y="${height - 7}" class="tick" text-anchor="middle">${esc(lab)}</text>`;
  });
  for (const s of series) {
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    out += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.values.forEach((v, i) => {
      out += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.color}"><title>${esc(s.label)} ${esc(labels[i])}: ${esc(fmtTick(v))}</title></circle>`;
    });
    const last = s.values[s.values.length - 1];
    out += `<text x="${x(s.values.length - 1) - 4}" y="${y(last) - 8}" class="lastval" fill="${s.color}" text-anchor="end">${esc(fmtTick(last))}</text>`;
  }
  out += "</svg>";
  return out;
}

// Vertical bar chart with the last bar highlighted.
export function barChart({ labels, values, color = TEAL, width = 640, height = 260, highlightLast = true, valueFmt = fmtTick }) {
  const min = Math.min(0, ...values), max = Math.max(...values);
  const { ticks, lo, hi } = niceTicks(min, max, 4);
  const iw = width - PAD.l - PAD.r, ih = height - PAD.t - PAD.b;
  const slot = iw / values.length;
  const bw = Math.min(56, slot * 0.62);
  const y = (v) => PAD.t + ih - ((v - lo) / (hi - lo)) * ih;
  let out = `<svg viewBox="0 0 ${width} ${height}" role="img" class="chart" preserveAspectRatio="xMidYMid meet">`;
  for (const t of ticks) {
    out += `<line x1="${PAD.l}" y1="${y(t)}" x2="${width - PAD.r}" y2="${y(t)}" class="grid"/>`;
    out += `<text x="${PAD.l - 7}" y="${y(t) + 4}" class="tick" text-anchor="end">${esc(fmtTick(t))}</text>`;
  }
  values.forEach((v, i) => {
    const cx = PAD.l + slot * i + slot / 2;
    const top = y(Math.max(v, 0)), bottom = y(Math.min(v, 0));
    const fill = highlightLast && i === values.length - 1 ? AMBER : color;
    out += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, bottom - top).toFixed(1)}" rx="3" fill="${fill}"><title>${esc(labels[i])}: ${esc(valueFmt(v))}</title></rect>`;
    out += `<text x="${cx}" y="${height - 7}" class="tick" text-anchor="middle">${esc(labels[i])}</text>`;
  });
  out += "</svg>";
  return out;
}

// Tiny inline trend line for KPI cards.
export function sparkline(values, color = TEAL, width = 150, height = 34) {
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * (width - 6) + 3).toFixed(1)},${(height - 4 - ((v - min) / span) * (height - 9)).toFixed(1)}`).join(" ");
  const last = pts.split(" ").pop().split(",");
  return `<svg viewBox="0 0 ${width} ${height}" class="spark" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="2.6" fill="${color}"/></svg>`;
}

// Horizontal bars: rows [{label, value}], value formatted by valueFmt.
export function hBarChart({ rows, width = 640, barH = 20, gap = 8, color = TEAL, valueFmt = fmtTick }) {
  const labelW = 150, valW = 74;
  const iw = width - labelW - valW;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const height = rows.length * (barH + gap) + 4;
  let out = `<svg viewBox="0 0 ${width} ${height}" role="img" class="chart" preserveAspectRatio="xMidYMid meet">`;
  rows.forEach((r, i) => {
    const y = 2 + i * (barH + gap);
    const w = Math.max(2, (r.value / max) * iw);
    out += `<text x="${labelW - 8}" y="${y + barH / 2 + 4}" class="tick" text-anchor="end">${esc(r.label)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="3" fill="${r.color || color}"><title>${esc(r.label)}: ${esc(valueFmt(r.value))}</title></rect>`;
    out += `<text x="${labelW + w + 7}" y="${y + barH / 2 + 4}" class="barval">${esc(valueFmt(r.value))}</text>`;
  });
  out += "</svg>";
  return out;
}

// Paired horizontal bars for the compare view: rows [{label, a, b}] with two
// series colours; a dashed marker shows an optional reference value.
export function compareBars({ rows, width = 680, barH = 13, gap = 16, colorA = TEAL, colorB = AMBER, valueFmt = fmtTick }) {
  const labelW = 132, valW = 150;
  const iw = width - labelW - valW;
  const height = rows.length * (barH * 2 + gap) + 6;
  let out = `<svg viewBox="0 0 ${width} ${height}" role="img" class="chart" preserveAspectRatio="xMidYMid meet">`;
  rows.forEach((r, i) => {
    const y = 3 + i * (barH * 2 + gap);
    const max = Math.max(r.a, r.b, r.ref || 0, 1);
    const wa = Math.max(2, (r.a / max) * iw);
    const wb = Math.max(2, (r.b / max) * iw);
    out += `<text x="${labelW - 8}" y="${y + barH + 3}" class="tick" text-anchor="end">${esc(r.label)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${wa.toFixed(1)}" height="${barH}" rx="3" fill="${colorA}"><title>${esc(r.label)}: ${esc(valueFmt(r.a))}</title></rect>`;
    out += `<rect x="${labelW}" y="${y + barH + 3}" width="${wb.toFixed(1)}" height="${barH}" rx="3" fill="${colorB}"><title>${esc(r.label)}: ${esc(valueFmt(r.b))}</title></rect>`;
    out += `<text x="${labelW + wa + 7}" y="${y + barH - 2}" class="barval">${esc(valueFmt(r.a))}</text>`;
    out += `<text x="${labelW + wb + 7}" y="${y + barH * 2 + 1}" class="barval">${esc(valueFmt(r.b))}</text>`;
    if (r.ref !== undefined && r.ref !== null) {
      const xr = labelW + (r.ref / max) * iw;
      out += `<line x1="${xr.toFixed(1)}" y1="${y - 2}" x2="${xr.toFixed(1)}" y2="${y + barH * 2 + 5}" class="refline"><title>National average: ${esc(valueFmt(r.ref))}</title></line>`;
    }
  });
  out += "</svg>";
  return out;
}

// Donut with centre label. slices: [{label, value, color}]
export function donutChart({ slices, size = 210, centerTop = "", centerBottom = "" }) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, w = 30;
  let angle = -Math.PI / 2;
  let out = `<svg viewBox="0 0 ${size} ${size}" role="img" class="chart donut" preserveAspectRatio="xMidYMid meet">`;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep), y2 = cy + r * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    out += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${s.color}" stroke-width="${w}"><title>${esc(s.label)}: ${esc(fmtTick(s.value))}</title></path>`;
    angle += sweep;
  }
  if (centerTop) out += `<text x="${cx}" y="${cy - 2}" class="donut-top" text-anchor="middle">${esc(centerTop)}</text>`;
  if (centerBottom) out += `<text x="${cx}" y="${cy + 16}" class="donut-bottom" text-anchor="middle">${esc(centerBottom)}</text>`;
  out += "</svg>";
  return out;
}
