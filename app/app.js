// DataNusantara — hash router and views. All content renders from data.js;
// charts are SVG from charts.js. No network requests anywhere.

import {
  YEARS, LATEST_YEAR, CATEGORIES, INDICATORS, AGE_STRUCTURE, URBAN_SHARE,
  PROVINCES, ISLAND_GROUPS, RELEASES, indicatorById, valueAt, formatValue,
} from "./data.js";
import { lineChart, barChart, sparkline, hBarChart, donutChart, CHART_COLORS } from "./charts.js";

const main = document.getElementById("main");
const yearSelect = document.getElementById("global-year");
const searchInput = document.getElementById("global-search");

let state = {
  year: LATEST_YEAR,
  query: "",
  category: "All",
  regionMetric: "hdi",
  regionGroup: "All",
  sortKey: "pop",
  sortDir: -1,
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function shortSource(ind) {
  return ind.source.split(",")[0]
    .replace("BPS-Statistics Indonesia", "BPS")
    .replace("Ministry of Health", "Kemenkes")
    .replace("Ministry of Energy and Mineral Resources (ESDM)", "ESDM");
}

function deltaInfo(ind, year) {
  const idx = YEARS.indexOf(year);
  if (idx <= 0) return null;
  const now = ind.series[idx], prev = ind.series[idx - 1];
  const diff = now - prev;
  const pct = prev !== 0 ? (diff / Math.abs(prev)) * 100 : 0;
  const arrow = diff > 0 ? "▲" : diff < 0 ? "▼" : "●";
  let cls = "flat";
  if (ind.deltaGood === "up") cls = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
  if (ind.deltaGood === "down") cls = diff < 0 ? "up" : diff > 0 ? "down" : "flat";
  const sign = diff > 0 ? "+" : "";
  // For indicators already measured in percent, show percentage points,
  // not a percent change of a percent.
  const isPercent = ind.unit.startsWith("%");
  const text = isPercent
    ? `${arrow} ${sign}${formatValue(ind, diff)} pts vs ${YEARS[idx - 1]}`
    : `${arrow} ${sign}${formatValue(ind, diff)} (${sign}${pct.toFixed(1)}%) vs ${YEARS[idx - 1]}`;
  return { cls, text };
}

function kpiCard(ind, accent) {
  const v = valueAt(ind, state.year);
  const d = deltaInfo(ind, state.year);
  const color = accent === "amber" ? CHART_COLORS.AMBER : accent === "red" ? CHART_COLORS.RED : CHART_COLORS.TEAL;
  return `<a class="kpi ${accent || ""}" href="#/indicator/${ind.id}">
    <span class="k-label">${esc(ind.name)}</span>
    <span class="k-value num">${formatValue(ind, v)} <span class="k-unit">${esc(ind.shortUnit)}</span></span>
    ${d ? `<span class="k-delta ${d.cls}">${esc(d.text)}</span>` : ""}
    ${sparkline(ind.series, color)}
    <span class="k-src">${state.year} · ${esc(shortSource(ind))}</span>
  </a>`;
}

function yearLabels() { return YEARS.map(String); }

function viewDashboard() {
  const pop = indicatorById("population");
  const gdpG = indicatorById("gdp-growth");
  const infl = indicatorById("inflation");
  const kpis = [
    ["population", ""], ["gdp-growth", ""], ["inflation", "amber"],
    ["unemployment", ""], ["poverty", "red"], ["hdi", "ink"],
  ].map(([id, accent]) => kpiCard(indicatorById(id), accent)).join("");

  const econChart = lineChart({
    labels: yearLabels(), zeroLine: true, yLabel: "GDP growth and inflation, percent",
    series: [
      { label: "GDP growth", color: CHART_COLORS.TEAL, values: gdpG.series },
      { label: "Inflation (Dec)", color: CHART_COLORS.RED, values: infl.series },
    ],
  });
  const popChart = barChart({ labels: yearLabels(), values: pop.series, color: CHART_COLORS.TEAL });

  const ageColors = ["#0e7c6b", "#3aa78f", "#e9a13b", "#7a6a3f", "#d94f30"];
  const ageDonut = donutChart({
    slices: AGE_STRUCTURE.map((a, i) => ({ label: a.group, value: a.share, color: ageColors[i] })),
    centerTop: `${URBAN_SHARE}%`, centerBottom: "urban, 2024",
  });
  const ageLegend = AGE_STRUCTURE.map((a, i) =>
    `<div><span class="sw" style="background:${ageColors[i]}"></span>${esc(a.group)} — <strong>${a.share}%</strong></div>`).join("");

  const topPop = [...PROVINCES].sort((a, b) => b.pop - a.pop).slice(0, 8);
  const popBars = hBarChart({
    rows: topPop.map((p) => ({ label: p.name, value: Math.round(p.pop / 100) / 10 })),
    valueFmt: (v) => `${v.toFixed(1)}M`,
  });

  const rel = RELEASES.slice(0, 3).map((r) => `
    <article class="release">
      <div class="r-date">${esc(r.date)} · ${esc(r.agency)}</div>
      <h3>${esc(r.title)}</h3>
      <p><span class="r-fig">${esc(r.figure)}</span> — ${esc(r.figureLabel)}</p>
    </article>`).join("");

  const topics = CATEGORIES.map((c) => {
    const n = INDICATORS.filter((i) => i.category === c).length;
    return `<a class="ind-card" href="#/indicators" data-topic="${esc(c)}">
      <span class="i-cat">Topic</span>
      <span class="i-name">${esc(c)}</span>
      <span class="i-meta">${n} indicators · ${YEARS[0]}–${LATEST_YEAR} · sources on every figure</span>
    </a>`;
  }).join("");

  main.innerHTML = `
  <section class="hero">
    <h1>Indonesia in numbers</h1>
    <p class="lede">The national statistics portal for the Republic of Indonesia — population, economy, work, health and 38 provinces, with the source and year on every figure. Pick a year above, search any indicator, or open a topic.</p>
    <p class="hero-meta">Reference year <strong>${state.year}</strong> · ${INDICATORS.length} headline indicators · ${PROVINCES.length} provinces · Updated 26 November 2026</p>
  </section>

  <div class="kpis" aria-label="Headline indicators for ${state.year}">${kpis}</div>

  <section class="section">
    <div class="grid2">
      <div class="panel">
        <h3>Growth and inflation, 2019–2025</h3>
        <p class="src">GDP growth and December inflation, % year on year · BPS-Statistics Indonesia</p>
        <div class="chart-wrap">${econChart}</div>
        <div class="chart-legend">
          <span><span class="sw" style="background:${CHART_COLORS.TEAL}"></span>GDP growth</span>
          <span><span class="sw" style="background:${CHART_COLORS.RED}"></span>Inflation (Dec)</span>
        </div>
        <p class="chart-note">The 2020 contraction (−2.07%) and the 2022 inflation spike (5.51%, fuel price adjustment) are the two breaks in an otherwise steady ~5% growth path. <a href="#/indicator/gdp-growth">Open GDP growth</a> · <a href="#/indicator/inflation">Open inflation</a></p>
      </div>
      <div class="panel">
        <h3>Population, 2019–2025</h3>
        <p class="src">Mid-year population, million people · BPS-Statistics Indonesia (2020 Census base)</p>
        <div class="chart-wrap">${popChart}</div>
        <p class="chart-note">285.9 million people in 2025 — the world's fourth-largest population. <a href="#/indicator/population">Open population</a> · <a href="#/regions">See it by province</a></p>
      </div>
    </div>
  </section>

  <section class="section">
    <h2>Who lives here</h2>
    <p class="sub">Age structure and settlement, 2024 · BPS population projection</p>
    <div class="grid2">
      <div class="panel">
        <h3>Population by age group</h3>
        <p class="src">Share of total population, % · BPS-Statistics Indonesia, 2024</p>
        <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
          <div>${ageDonut}</div>
          <div class="chart-legend" style="flex-direction:column;gap:7px;margin-top:0">${ageLegend}</div>
        </div>
        <p class="chart-note">Two thirds of Indonesians are of working age (15–64). The dependency ratio is about 46 dependents per 100 working-age people — the demographic window runs to the mid-2030s.</p>
      </div>
      <div class="panel">
        <h3>Most populous provinces</h3>
        <p class="src">Population 2024, million people · BPS-Statistics Indonesia</p>
        <div class="chart-wrap">${popBars}</div>
        <p class="chart-note">West Java alone (50.4M) holds more people than most countries. <a href="#/regions">All 38 provinces</a></p>
      </div>
    </div>
  </section>

  <section class="section">
    <h2>Latest releases</h2>
    <p class="sub">Official releases from BPS and Bank Indonesia, newest first</p>
    ${rel}
    <p><a class="btn ghost" href="#/releases">All releases</a></p>
  </section>

  <section class="section">
    <h2>Browse by topic</h2>
    <p class="sub">Every indicator opens a detail page with its full 2019–2025 series, definition and source.</p>
    <div class="ind-grid">${topics}</div>
  </section>`;

  main.querySelectorAll("[data-topic]").forEach((a) => {
    a.addEventListener("click", () => { state.category = a.getAttribute("data-topic"); });
  });
}

function filteredIndicators() {
  const q = state.query.trim().toLowerCase();
  return INDICATORS.filter((i) => {
    if (state.category !== "All" && i.category !== state.category) return false;
    if (!q) return true;
    return (i.name + " " + i.category + " " + i.definition).toLowerCase().includes(q);
  });
}

function viewIndicators() {
  const list = filteredIndicators();
  const chips = ["All", ...CATEGORIES].map((c) =>
    `<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${state.category === c}">${esc(c)}</button>`).join("");
  const cards = list.map((ind) => {
    const v = valueAt(ind, state.year);
    const d = deltaInfo(ind, state.year);
    return `<a class="ind-card" href="#/indicator/${ind.id}">
      <span class="i-cat">${esc(ind.category)}</span>
      <span class="i-name">${esc(ind.name)}</span>
      <span class="i-val num">${formatValue(ind, v)} <span style="font-size:13px;color:var(--muted)">${esc(ind.unit)}</span></span>
      <span class="i-meta">${state.year} · ${esc(shortSource(ind))}${d ? ` · <span class="${d.cls}">${esc(d.text)}</span>` : ""}</span>
      ${sparkline(ind.series, CHART_COLORS.TEAL)}
    </a>`;
  }).join("");
  main.innerHTML = `
  <section class="hero">
    <h1>All indicators</h1>
    <p class="lede">${INDICATORS.length} headline series for Indonesia, ${YEARS[0]}–${LATEST_YEAR}. Filter by topic or search; change the reference year in the header and every value follows.</p>
  </section>
  <div class="controls">
    <label>Search <input id="ind-search" type="search" name="q" placeholder="e.g. poverty, exports…" value="${esc(state.query)}" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Filter by topic">${chips}</div>
  </div>
  <p class="count-line" aria-live="polite">${list.length} of ${INDICATORS.length} indicators shown for ${state.year}${state.category !== "All" ? ` in ${esc(state.category)}` : ""}${state.query ? ` matching “${esc(state.query)}”` : ""}</p>
  ${list.length ? `<div class="ind-grid">${cards}</div>` : `<div class="empty"><p>No indicator matches that search.</p><p><button class="btn ghost" type="button" id="clear-filters">Clear search and filters</button></p></div>`}`;
  const s = document.getElementById("ind-search");
  s.addEventListener("input", () => {
    state.query = s.value;
    searchInput.value = s.value;
    const pos = s.selectionStart;
    viewIndicators();
    const again = document.getElementById("ind-search");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  main.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    state.category = b.getAttribute("data-cat");
    viewIndicators();
  }));
  const clear = document.getElementById("clear-filters");
  if (clear) clear.addEventListener("click", () => {
    state.query = ""; state.category = "All"; searchInput.value = "";
    viewIndicators();
  });
}

function csvFor(ind) {
  const rows = [["Year", ind.name + " (" + ind.unit + ")", "Source"]];
  YEARS.forEach((y, i) => rows.push([y, ind.series[i], ind.source]));
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

function viewIndicator(id) {
  const ind = indicatorById(id);
  if (!ind) {
    main.innerHTML = `<div class="empty"><p>That indicator does not exist.</p><p><a class="btn" href="#/indicators">Browse all indicators</a></p></div>`;
    return;
  }
  const v = valueAt(ind, state.year);
  const d = deltaInfo(ind, state.year);
  const chart = lineChart({
    labels: yearLabels(), zeroLine: ind.series.some((x) => x < 0),
    yLabel: `${ind.name}, ${ind.unit}`,
    series: [{ label: ind.name, color: CHART_COLORS.TEAL, values: ind.series }],
  });
  const bars = barChart({ labels: yearLabels(), values: ind.series });
  const tableRows = YEARS.map((y, i) => {
    const prev = i > 0 ? ind.series[i - 1] : null;
    const chg = prev === null ? "—" : (ind.series[i] - prev > 0 ? "+" : "") + formatValue(ind, ind.series[i] - prev);
    const mark = y === state.year ? ` style="background:#f4efe0;font-weight:700"` : "";
    return `<tr${mark}><td>${y}${y === state.year ? " · selected" : ""}</td><td class="num">${formatValue(ind, ind.series[i])}</td><td class="num">${chg}</td><td style="text-align:left">${esc(shortSource(ind))}</td></tr>`;
  }).join("");
  const related = INDICATORS.filter((i) => i.category === ind.category && i.id !== ind.id).slice(0, 4)
    .map((i) => `<li><a href="#/indicator/${i.id}">${esc(i.name)}</a> — ${formatValue(i, valueAt(i, state.year))} ${esc(i.unit)} (${state.year})</li>`).join("");

  main.innerHTML = `
  <p class="crumb"><a href="#/">Dashboard</a> › <a href="#/indicators">Indicators</a> › ${esc(ind.category)}</p>
  <section class="hero">
    <h1>${esc(ind.name)}</h1>
    <div class="big-figure">
      <span class="bf-val num">${formatValue(ind, v)}</span>
      <span class="bf-unit">${esc(ind.unit)} · ${state.year}</span>
      ${d ? `<span class="k-delta ${d.cls}" style="font-size:14px">${esc(d.text)}</span>` : ""}
    </div>
    <p class="hero-meta">Source: ${esc(ind.source)} · Series ${YEARS[0]}–${LATEST_YEAR}${state.year === LATEST_YEAR ? " · 2025 is the latest official estimate" : ""}</p>
  </section>
  <div class="two-col">
    <div class="stack">
      <div class="panel">
        <h3>Trend, ${YEARS[0]}–${LATEST_YEAR}</h3>
        <p class="src">${esc(ind.name)} (${esc(ind.unit)}) · ${esc(ind.source)}</p>
        <div class="chart-wrap">${chart}</div>
        <div class="chart-wrap" style="margin-top:10px">${bars}</div>
        <p class="chart-note">Line and bars show the same series; the amber bar is ${LATEST_YEAR}. Hover a point or bar for its value.</p>
      </div>
      <div class="tbl-wrap">
        <table>
          <caption>${esc(ind.name)} by year (${esc(ind.unit)})</caption>
          <thead><tr><th>Year</th><th>Value</th><th>Change vs prior year</th><th style="text-align:left">Source</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </div>
    <div class="stack">
      <div class="def-box">
        <h3>What this measures</h3>
        <p style="margin:0">${esc(ind.definition)}</p>
      </div>
      <div class="panel">
        <h3>Reading the figure</h3>
        <p style="margin:0">${esc(ind.note)}</p>
      </div>
      <div class="panel">
        <h3>Download</h3>
        <p style="margin:0 0 10px">The full ${YEARS[0]}–${LATEST_YEAR} series as CSV, with source on every row.</p>
        <button class="btn" type="button" id="dl-csv">Download CSV</button>
      </div>
      ${related ? `<div class="panel"><h3>Related indicators</h3><ul class="tight">${related}</ul></div>` : ""}
    </div>
  </div>`;
  document.getElementById("dl-csv").addEventListener("click", () => {
    const blob = new Blob([csvFor(ind)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `indonesia-${ind.id}-${YEARS[0]}-${LATEST_YEAR}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
}

const REGION_METRICS = {
  hdi: { label: "Human Development Index (IPM), 2024", fmt: (v) => v.toFixed(2), good: "high" },
  poverty: { label: "Poverty rate, Sep 2024 (%)", fmt: (v) => v.toFixed(2) + "%", good: "low" },
  grdpPc: { label: "GRDP per capita, 2024 (million Rp)", fmt: (v) => "Rp " + v.toFixed(1) + " jt", good: "high" },
  growth: { label: "GRDP growth, 2024 (%)", fmt: (v) => v.toFixed(2) + "%", good: "high" },
  pop: { label: "Population, 2024 (thousand)", fmt: (v) => v.toLocaleString("en-US"), good: "neutral" },
};

function tileColor(metric, value, min, max) {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  const good = REGION_METRICS[metric].good;
  const s = good === "low" ? 1 - t : t; // 1 = best
  // interpolate red -> amber -> teal
  const stops = [[201, 64, 42], [233, 161, 59], [14, 124, 107]];
  const seg = s < 0.5 ? 0 : 1;
  const f = s < 0.5 ? s * 2 : (s - 0.5) * 2;
  const c = stops[seg].map((a, i) => Math.round(a + (stops[seg + 1][i] - a) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function viewRegions() {
  const metric = state.regionMetric;
  const m = REGION_METRICS[metric];
  const rows = PROVINCES.filter((p) => state.regionGroup === "All" || p.island === state.regionGroup);
  const vals = PROVINCES.map((p) => p[metric]);
  const min = Math.min(...vals), max = Math.max(...vals);

  const tiles = [...rows].sort((a, b) => a.name.localeCompare(b.name)).map((p) => `
    <div class="tile" style="background:${tileColor(metric, p[metric], min, max)}" title="${esc(p.name)}: ${esc(m.fmt(p[metric]))}">
      <span class="t-name">${esc(p.name)}</span>
      <span><span class="t-val num">${esc(m.fmt(p[metric]))}</span><br><span class="t-sub">${esc(p.island)}</span></span>
    </div>`).join("");

  const sorted = [...rows].sort((a, b) => {
    const av = a[state.sortKey], bv = b[state.sortKey];
    return (typeof av === "string" ? av.localeCompare(bv) : av - bv) * state.sortDir;
  });
  const totalPop = rows.reduce((a, p) => a + p.pop, 0);
  const head = (key, label) => {
    const arrow = state.sortKey === key ? (state.sortDir === 1 ? " ↑" : " ↓") : "";
    return `<th><button class="sort" type="button" data-sort="${key}">${label}${arrow}</button></th>`;
  };
  const tableRows = sorted.map((p) => `<tr>
    <td>${esc(p.name)}</td><td style="text-align:left">${esc(p.island)}</td>
    <td class="num">${p.pop.toLocaleString("en-US")}</td>
    <td class="num">${p.grdpPc.toFixed(1)}</td>
    <td class="num">${p.poverty.toFixed(2)}%</td>
    <td class="num">${p.hdi.toFixed(2)}</td>
    <td class="num">${p.growth.toFixed(2)}%</td>
  </tr>`).join("");

  const top5 = [...PROVINCES].sort((a, b) => (m.good === "low" ? a[metric] - b[metric] : b[metric] - a[metric])).slice(0, 8);
  const topBars = hBarChart({
    rows: top5.map((p) => ({ label: p.name, value: p[metric], color: tileColor(metric, p[metric], min, max) })),
    valueFmt: (v) => m.fmt(v),
  });

  const metricOptions = Object.entries(REGION_METRICS).map(([k, v]) =>
    `<option value="${k}"${k === metric ? " selected" : ""}>${esc(v.label)}</option>`).join("");
  const groupOptions = ["All", ...ISLAND_GROUPS].map((g) =>
    `<option value="${esc(g)}"${g === state.regionGroup ? " selected" : ""}>${g === "All" ? "All island groups" : esc(g)}</option>`).join("");

  main.innerHTML = `
  <section class="hero">
    <h1>38 provinces</h1>
    <p class="lede">Indonesia is governed as 38 provinces across six island groups. Compare them by development, poverty, output per person or growth — the tile view colours every province by the measure you pick.</p>
    <p class="hero-meta">Sources: BPS provincial PDRB, Susenas (poverty, Sep 2024) and IPM 2024 · Population 2024 in thousand</p>
  </section>
  <div class="controls">
    <label>Colour tiles by <select id="region-metric">${metricOptions}</select></label>
    <label>Island group <select id="region-group">${groupOptions}</select></label>
  </div>
  <section class="section">
    <h2>Province tiles — ${esc(m.label)}</h2>
    <p class="sub">Each tile is one province; greener is better on this measure. ${rows.length} of ${PROVINCES.length} provinces shown.</p>
    <div class="tiles">${tiles}</div>
    <div class="tile-scale"><span>Worse</span><span class="ramp" style="background:linear-gradient(90deg,#c9402a,#e9a13b,#0e7c6b)"></span><span>Better</span><span>· Range ${esc(m.fmt(min))} to ${esc(m.fmt(max))}</span></div>
  </section>
  <section class="section">
    <div class="grid2">
      <div class="panel">
        <h3>Leaders on this measure</h3>
        <p class="src">${esc(m.label)} · BPS-Statistics Indonesia</p>
        <div class="chart-wrap">${topBars}</div>
      </div>
      <div class="panel">
        <h3>How to read this</h3>
        <p>Jakarta leads on development (IPM 84.15) and output per person, while resource provinces — East Kalimantan, Riau, North Maluku — post the highest GRDP per capita and growth. Poverty is lowest in Bali (3.80%) and highest in Highland Papua (32.97%).</p>
        <p style="margin-bottom:0">Java holds 56% of the population; the eastern provinces (Maluku &amp; Papua) hold under 3% but cover a third of the land area. Full figures are in the table below — click a column heading to sort.</p>
      </div>
    </div>
  </section>
  <section class="section">
    <h2>Province table</h2>
    <p class="sub">Click a heading to sort. GRDP per capita in million rupiah at current prices.</p>
    <div class="tbl-wrap">
      <table>
        <caption>Provinces of Indonesia, 2024 (BPS)</caption>
        <thead><tr>${head("name", "Province")}${head("island", "Island group")}${head("pop", "Population (000)")}${head("grdpPc", "GRDP / capita")}${head("poverty", "Poverty %")}${head("hdi", "IPM")}${head("growth", "Growth %")}</tr></thead>
        <tbody>${tableRows}
        <tr class="total"><td>Shown total (${rows.length} provinces)</td><td></td><td class="num">${totalPop.toLocaleString("en-US")}</td><td colspan="4"></td></tr>
        </tbody>
      </table>
    </div>
  </section>`;

  document.getElementById("region-metric").addEventListener("change", (e) => { state.regionMetric = e.target.value; viewRegions(); });
  document.getElementById("region-group").addEventListener("change", (e) => { state.regionGroup = e.target.value; viewRegions(); });
  main.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => {
    const k = b.getAttribute("data-sort");
    if (state.sortKey === k) state.sortDir *= -1; else { state.sortKey = k; state.sortDir = k === "name" || k === "island" ? 1 : -1; }
    viewRegions();
  }));
}

function viewReleases() {
  const items = RELEASES.map((r) => `
    <article class="release">
      <div class="r-date">${esc(r.date)} · ${esc(r.agency)}</div>
      <h3>${esc(r.title)}</h3>
      <p><span class="r-fig">${esc(r.figure)}</span> — ${esc(r.figureLabel)}. ${esc(r.body)}</p>
    </article>`).join("");
  main.innerHTML = `
  <section class="hero">
    <h1>Latest releases</h1>
    <p class="lede">The most recent official statistical releases for Indonesia, from BPS-Statistics Indonesia, Bank Indonesia and the Ministry of Health.</p>
  </section>
  ${items}
  <p class="chart-note">Release calendar: GDP quarterly (early Feb, May, Aug, Nov); inflation monthly on the first working day; labour (Sakernas) February and August; poverty (Susenas) March and September; IPM each December.</p>`;
}

function viewMethodology() {
  main.innerHTML = `
  <section class="hero">
    <h1>Sources &amp; methods</h1>
    <p class="lede">Where every figure on DataNusantara comes from, how it is measured, and how to cite it.</p>
  </section>
  <div class="method panel">
    <h3>Source agencies</h3>
    <ul>
      <li><strong>BPS-Statistics Indonesia</strong> — population, national accounts (GDP), CPI inflation, Sakernas labour force, Susenas poverty and welfare, IPM, foreign trade, rice production.</li>
      <li><strong>Bank Indonesia</strong> — foreign exchange reserves and the BI policy rate.</li>
      <li><strong>Ministry of Health</strong> — Indonesian Nutrition Status Survey (SSGI) for child stunting.</li>
      <li><strong>APJII</strong> — internet penetration survey.</li>
      <li><strong>Ministry of Energy and Mineral Resources (ESDM)</strong> — electrification ratio.</li>
      <li><strong>World Bank World Development Indicators</strong> — US-dollar conversions for GDP and GDP per capita.</li>
    </ul>
    <h3>Reference years and estimates</h3>
    <p>Each series runs ${YEARS[0]}–${LATEST_YEAR}. Values for ${LATEST_YEAR} are the latest official estimates or projections published by 26 November 2026: full-year estimates for GDP growth, December for inflation, August for unemployment, September for poverty, and mid-year projections for population. Provincial figures are for 2024, the latest complete provincial round (PDRB, Susenas September 2024, IPM 2024).</p>
    <h3>Definitions in brief</h3>
    <ul>
      <li><strong>Poverty line</strong> — the rupiah cost of 2,100 kcal of food per person per day plus basic non-food needs, set by BPS from Susenas.</li>
      <li><strong>Open unemployment (TPT)</strong> — people 15+ without work who are seeking work, as a share of the labour force (Sakernas).</li>
      <li><strong>IPM</strong> — geometric mean of health (life expectancy), education (expected and mean years of schooling) and living-standard (adjusted per-capita expenditure) indices.</li>
      <li><strong>GRDP per capita</strong> — provincial gross regional domestic product at current prices divided by population; resource provinces score high because mining and oil output is divided by small populations.</li>
    </ul>
    <h3>Revisions</h3>
    <p>BPS revises national accounts quarterly and rebases periodically; CPI weights follow the Cost of Living Survey. Figures here are as published at the update date in the footer; small differences from later vintages are revisions, not errors. The 2023 life-expectancy step reflects the updated life table from the 2020 Census long-form.</p>
    <h3>How to cite</h3>
    <p>“BPS-Statistics Indonesia, [indicator], [year], via DataNusantara (accessed 26 November 2026).” Every indicator page names its exact source publication; CSV downloads carry the source on each row.</p>
    <h3>About this site</h3>
    <p>DataNusantara is an independent, offline presentation of official statistics. The complete dataset is embedded in the site's own files, so it works with no network connection, on desktop and phone. It is not affiliated with BPS or any government agency.</p>
  </div>`;
}

function setNav(route) {
  document.querySelectorAll(".mainnav a").forEach((a) => {
    if (a.getAttribute("data-nav") === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/");
  window.scrollTo(0, 0);
  if (parts[0] === "" ) { setNav("home"); viewDashboard(); }
  else if (parts[0] === "indicators") { setNav("indicators"); viewIndicators(); }
  else if (parts[0] === "indicator" && parts[1]) { setNav("indicators"); viewIndicator(parts[1]); }
  else if (parts[0] === "regions") { setNav("regions"); viewRegions(); }
  else if (parts[0] === "releases") { setNav("releases"); viewReleases(); }
  else if (parts[0] === "methodology") { setNav("methodology"); viewMethodology(); }
  else { setNav("home"); viewDashboard(); }
}

function init() {
  yearSelect.innerHTML = YEARS.map((y) => `<option value="${y}"${y === state.year ? " selected" : ""}>${y}${y === LATEST_YEAR ? " (latest)" : ""}</option>`).join("");
  yearSelect.addEventListener("change", () => {
    state.year = Number(yearSelect.value);
    route();
  });
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = searchInput.value;
      if (!location.hash.startsWith("#/indicators")) location.hash = "#/indicators";
      else viewIndicators();
    }, 180);
  });
  window.addEventListener("hashchange", route);
  route();
}

init();
