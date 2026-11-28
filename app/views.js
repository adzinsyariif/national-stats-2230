// DataNusantara views. Each view renders into <main> from data.js and wires
// its own controls. The router in app.js owns the hash and shared state.

import {
  YEARS, LATEST_YEAR, CATEGORIES, INDICATORS, AGE_STRUCTURE, URBAN_SHARE,
  PROVINCES, ISLAND_GROUPS, RELEASES,
  indicatorById, valueAt, formatValue, tradeBalanceSeries,
  provinceBySlug, provinceSlug, nationalAverages, islandAggregates, provinceRank,
} from "./data.js";
import { lineChart, barChart, sparkline, hBarChart, compareBars, donutChart, CHART_COLORS } from "./charts.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function shortSource(ind) {
  return ind.source.split(",")[0].replace("BPS-Statistics Indonesia", "BPS");
}

// Year-on-year change for the selected year, phrased for the KPI cards.
export function deltaInfo(ind, year) {
  const idx = YEARS.indexOf(year);
  if (idx <= 0) return { text: "first year shown", cls: "flat" };
  const cur = ind.series[idx], prev = ind.series[idx - 1];
  const diff = cur - prev;
  const pct = prev !== 0 ? (diff / Math.abs(prev)) * 100 : 0;
  const arrow = diff > 0 ? "▲" : diff < 0 ? "▼" : "▬";
  const good = ind.deltaGood === "neutral" || diff === 0 ? null : (ind.deltaGood === "up") === (diff > 0);
  const cls = good === null ? "flat" : good ? "good" : "bad";
  const unit = ind.shortUnit === "%" ? " pts" : "";
  const mag = Math.abs(diff).toLocaleString("en-US", { minimumFractionDigits: ind.decimals, maximumFractionDigits: ind.decimals });
  const pctText = ind.shortUnit === "%" ? "" : ` (${diff > 0 ? "+" : ""}${pct.toFixed(1)}%)`;
  return { text: `${arrow} ${diff > 0 ? "+" : diff < 0 ? "−" : ""}${mag}${unit}${pctText} vs ${year - 1}`, cls };
}

function kpiCard(ind, year, accent) {
  const v = valueAt(ind, year);
  const d = deltaInfo(ind, year);
  const colors = { teal: CHART_COLORS.TEAL, amber: CHART_COLORS.AMBER, red: CHART_COLORS.RED, ink: CHART_COLORS.INK };
  return `<a class="kpi ${accent}" href="#/indicator/${ind.id}">
    <span class="k-label">${esc(ind.name)}</span>
    <span class="k-value num">${esc(formatValue(ind, v))} <span class="k-unit">${esc(ind.shortUnit)}</span></span>
    <span class="k-delta ${d.cls}">${esc(d.text)}</span>
    ${sparkline(ind.series, colors[accent] || CHART_COLORS.TEAL)}
    <span class="k-src">${year} · ${esc(shortSource(ind))}</span>
  </a>`;
}

function hero(title, lede, meta) {
  return `<div class="hero"><h1>${esc(title)}</h1><p class="lede">${lede}</p>${meta ? `<p class="hero-meta">${meta}</p>` : ""}</div>`;
}

function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------------------------------------------------------------- dashboard
export function viewDashboard(main, state) {
  const year = state.year;
  const headline = ["population", "gdp-growth", "inflation", "unemployment", "poverty", "hdi"];
  const accents = ["teal", "teal", "amber", "teal", "red", "ink"];
  const gdp = indicatorById("gdp-growth");
  const inf = indicatorById("inflation");
  const pop = indicatorById("population");
  const balance = tradeBalanceSeries();
  const islands = islandAggregates();
  const ageColors = [CHART_COLORS.TEAL, "#3aa08c", CHART_COLORS.AMBER, CHART_COLORS.SLATE, CHART_COLORS.RED];

  // Biggest one-year improvements at the selected year (computed from series).
  const movers = INDICATORS
    .map((ind) => ({ ind, d: deltaInfo(ind, year) }))
    .filter((m) => m.d.cls === "good")
    .slice(0, 5);

  main.innerHTML = `
    ${hero("Indonesia in numbers",
      "The national statistics portal for the Republic of Indonesia — population, economy, work, health and 38 provinces, with the source and year on every figure. Pick a year above, search any indicator, compare two provinces, or open a topic.",
      `Reference year <strong>${year}</strong> · ${INDICATORS.length} headline indicators · 38 provinces · Updated 28 November 2026`)}
    <section class="kpis" aria-label="Headline indicators">
      ${headline.map((id, i) => kpiCard(indicatorById(id), year, accents[i])).join("")}
    </section>
    <div class="grid2">
      <section class="panel">
        <h3>Growth and inflation, 2019–2025</h3>
        <p class="src">GDP growth and December inflation, % year on year · BPS-Statistics Indonesia</p>
        ${lineChart({ labels: YEARS.map(String), series: [
          { label: "GDP growth", color: CHART_COLORS.TEAL, values: gdp.series },
          { label: "Inflation", color: CHART_COLORS.RED, values: inf.series },
        ], zeroLine: true })}
        <p class="legend"><span class="sw teal"></span>GDP growth <span class="sw red"></span>Inflation (Dec)</p>
      </section>
      <section class="panel">
        <h3>Population, 2019–2025</h3>
        <p class="src">Mid-year population, million people · BPS-Statistics Indonesia (2020 Census base)</p>
        ${barChart({ labels: YEARS.map(String), values: pop.series, valueFmt: (v) => `${v.toFixed(1)} M` })}
        <p class="panel-note">2025 (amber) is the latest projection: <strong>${formatValue(pop, valueAt(pop, 2025))} million</strong> people, ${URBAN_SHARE}% of them in urban areas (2024).</p>
      </section>
    </div>
    <div class="grid2">
      <section class="panel">
        <h3>Merchandise trade balance, 2019–2025</h3>
        <p class="src">Exports minus imports, US$ billion · computed from BPS foreign trade statistics</p>
        ${barChart({ labels: YEARS.map(String), values: balance, color: CHART_COLORS.SLATE, valueFmt: (v) => `US$${v.toFixed(1)} bn` })}
        <p class="panel-note">A surplus every year since 2020. <a href="#/indicator/exports">Exports</a> · <a href="#/indicator/imports">Imports</a></p>
      </section>
      <section class="panel">
        <h3>Population by island group, 2024</h3>
        <p class="src">Million people · computed from the BPS province table on the <a href="#/regions">Provinces</a> page</p>
        ${hBarChart({ rows: islands.map((g) => ({ label: g.group, value: Math.round(g.pop / 100) / 10 })), valueFmt: (v) => `${v.toFixed(1)} M` })}
        <p class="panel-note">Java's six provinces hold more people than the other five island groups combined. <a href="#/compare">Compare two provinces →</a></p>
      </section>
    </div>
    <div class="grid2">
      <section class="panel">
        <h3>Age structure, 2024</h3>
        <p class="src">Share of population by age group · BPS population projection</p>
        <div class="donutwrap">
          ${donutChart({ slices: AGE_STRUCTURE.map((a, i) => ({ label: a.group, value: a.share, color: ageColors[i] })), centerTop: "283.5 M", centerBottom: "people, 2024" })}
          <ul class="donut-legend">
            ${AGE_STRUCTURE.map((a, i) => `<li><span class="sw" style="background:${ageColors[i]}"></span>${esc(a.group)} — <strong>${a.share}%</strong></li>`).join("")}
          </ul>
        </div>
      </section>
      <section class="panel">
        <h3>Improving fastest into ${year}</h3>
        <p class="src">Headline indicators moving the right way year on year · computed from the series above</p>
        <ul class="movers">
          ${movers.map((m) => `<li><a href="#/indicator/${m.ind.id}">${esc(m.ind.name)}</a> <span class="k-delta good">${esc(m.d.text)}</span></li>`).join("")}
        </ul>
        <p class="panel-note">Full table on <a href="#/indicators">All indicators</a>; definitions and sources on <a href="#/methodology">Sources &amp; methods</a>.</p>
      </section>
    </div>
    <section class="section">
      <h2>Explore by topic</h2>
      <p class="sub">Every indicator has its own page with the full 2019–2025 series, a data table and a CSV download.</p>
      <div class="topics">
        ${CATEGORIES.map((c) => `<a class="topic" href="#/indicators" data-topic="${esc(c)}"><strong>${esc(c)}</strong><span>${INDICATORS.filter((i) => i.category === c).length} indicators</span></a>`).join("")}
      </div>
    </section>
    <section class="section">
      <h2>Latest releases</h2>
      <p class="sub">The newest official figures behind this portal.</p>
      <div class="grid3">
        ${RELEASES.slice(0, 3).map(releaseCard).join("")}
      </div>
      <p class="more"><a href="#/releases">All releases →</a></p>
    </section>`;
  main.querySelectorAll("[data-topic]").forEach((a) => {
    a.addEventListener("click", () => { state.category = a.getAttribute("data-topic"); });
  });
}

function releaseCard(r) {
  return `<article class="release">
    <p class="r-meta">${esc(r.date)} · ${esc(r.agency)}</p>
    <h3>${esc(r.title)}</h3>
    <p class="r-figure num">${esc(r.figure)} <span>${esc(r.figureLabel)}</span></p>
    <p>${esc(r.body)}</p>
  </article>`;
}

// --------------------------------------------------------------- indicators
function filteredIndicators(state) {
  const q = state.query.trim().toLowerCase();
  return INDICATORS.filter((ind) => {
    if (state.category !== "All" && ind.category !== state.category) return false;
    if (!q) return true;
    return (ind.name + " " + ind.category + " " + ind.definition).toLowerCase().includes(q);
  });
}

export function viewIndicators(main, state, rerender) {
  const rows = filteredIndicators(state);
  const year = state.year;
  main.innerHTML = `
    ${hero("All indicators", "Every headline series on this portal. Values follow the reference year picked at the top; open any row for the full series, chart and data table.", `${rows.length} of ${INDICATORS.length} indicators shown · reference year ${year}`)}
    <div class="toolbar">
      <label class="searchbox grow"><span class="sr-only">Filter indicators</span>
        <input id="ind-search" type="search" placeholder="Filter by name or keyword…" value="${esc(state.query)}" autocomplete="off">
      </label>
      <div class="chips" role="group" aria-label="Topic filter">
        ${["All", ...CATEGORIES].map((c) => `<button type="button" class="chip${state.category === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>
    </div>
    ${rows.length === 0 ? `<p class="empty">No indicator matches. <button type="button" id="clear-filter" class="linkbtn">Clear the filter</button></p>` : `
    <div class="tablewrap"><table class="data">
      <thead><tr><th>Indicator</th><th>Topic</th><th class="num">Value, ${year}</th><th>Change vs ${year - 1}</th><th>Trend 2019–2025</th><th>Source</th></tr></thead>
      <tbody>
        ${rows.map((ind) => {
          const d = deltaInfo(ind, year);
          return `<tr>
            <td><a href="#/indicator/${ind.id}"><strong>${esc(ind.name)}</strong></a><span class="cell-sub">${esc(ind.unit)}</span></td>
            <td>${esc(ind.category)}</td>
            <td class="num"><strong>${esc(formatValue(ind, valueAt(ind, year)))}</strong> ${esc(ind.shortUnit)}</td>
            <td><span class="k-delta ${d.cls}">${esc(d.text)}</span></td>
            <td>${sparkline(ind.series, CHART_COLORS.TEAL, 110, 26)}</td>
            <td class="src-cell">${esc(shortSource(ind))}</td>
          </tr>`;
        }).join("")}
      </tbody>
    </table></div>`}`;
  const search = document.getElementById("ind-search");
  search.addEventListener("input", () => {
    state.query = search.value;
    const pos = search.selectionStart;
    rerender();
    const again = document.getElementById("ind-search");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  main.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => { state.category = b.getAttribute("data-cat"); rerender(); }));
  const clear = document.getElementById("clear-filter");
  if (clear) clear.addEventListener("click", () => { state.query = ""; state.category = "All"; rerender(); });
}

// ---------------------------------------------------------- indicator detail
function csvFor(ind) {
  const lines = [`Indicator,${ind.name}`, `Unit,${ind.unit}`, `Source,"${ind.source}"`, "Year,Value"];
  YEARS.forEach((y, i) => lines.push(`${y},${ind.series[i]}`));
  return lines.join("\n") + "\n";
}

export function viewIndicator(main, state, id, rerender) {
  const ind = indicatorById(id);
  if (!ind) {
    main.innerHTML = `${hero("Indicator not found", "That indicator does not exist on this portal.", "")}<p><a href="#/indicators">← All indicators</a></p>`;
    return;
  }
  const year = state.year;
  const v = valueAt(ind, year);
  const d = deltaInfo(ind, year);
  const compareId = state.compareIndicator && state.compareIndicator !== id ? state.compareIndicator : null;
  const other = compareId ? indicatorById(compareId) : null;
  const indexed = (s) => s.map((x) => Math.round((x / s[0]) * 1000) / 10);

  main.innerHTML = `
    <p class="crumbs"><a href="#/indicators">All indicators</a> › ${esc(ind.category)} › <strong>${esc(ind.name)}</strong></p>
    ${hero(ind.name, esc(ind.definition), `${esc(ind.unit)} · Source: ${esc(ind.source)}`)}
    <section class="kpis one">
      <div class="kpi teal static">
        <span class="k-label">${esc(ind.name)}, ${year}</span>
        <span class="k-value num">${esc(formatValue(ind, v))} <span class="k-unit">${esc(ind.shortUnit)}</span></span>
        <span class="k-delta ${d.cls}">${esc(d.text)}</span>
        <span class="k-src">${esc(ind.source)}</span>
      </div>
      <div class="panel grow">
        <h3>What this means</h3>
        <p>${esc(ind.note)}</p>
        <p class="panel-note">Reference year follows the picker at the top of the page. 2025 figures are the latest official estimates available at 28 November 2026.</p>
      </div>
    </section>
    <section class="panel">
      <h3>${esc(ind.name)}, 2019–2025</h3>
      <p class="src">${esc(ind.unit)} · ${esc(ind.source)}</p>
      ${lineChart({ labels: YEARS.map(String), series: [{ label: ind.name, color: CHART_COLORS.TEAL, values: ind.series }], zeroLine: Math.min(...ind.series) < 0 })}
    </section>
    <div class="grid2">
      <section class="panel">
        <h3>Data table</h3>
        <p class="src">The full series, with the year-on-year change. <button type="button" id="dl-csv" class="linkbtn">Download CSV</button></p>
        <div class="tablewrap"><table class="data compact">
          <thead><tr><th>Year</th><th class="num">Value</th><th class="num">Change</th></tr></thead>
          <tbody>
            ${YEARS.map((y, i) => {
              const change = i === 0 ? "—" : (ind.series[i] - ind.series[i - 1]).toLocaleString("en-US", { minimumFractionDigits: ind.decimals, maximumFractionDigits: ind.decimals, signDisplay: "exceptZero" });
              return `<tr${y === year ? ' class="hl"' : ""}><td>${y}</td><td class="num">${esc(formatValue(ind, ind.series[i]))} ${esc(ind.shortUnit)}</td><td class="num">${change}</td></tr>`;
            }).join("")}
          </tbody>
        </table></div>
      </section>
      <section class="panel">
        <h3>Compare with another indicator</h3>
        <p class="src">Both series indexed to 2019 = 100, so different units share one chart. Computed from the series on this site.</p>
        <label class="selectrow">Second indicator
          <select id="compare-ind">
            <option value="">— none —</option>
            ${INDICATORS.filter((x) => x.id !== id).map((x) => `<option value="${x.id}"${x.id === compareId ? " selected" : ""}>${esc(x.name)}</option>`).join("")}
          </select>
        </label>
        ${other ? `
          ${lineChart({ labels: YEARS.map(String), series: [
            { label: ind.name, color: CHART_COLORS.TEAL, values: indexed(ind.series) },
            { label: other.name, color: CHART_COLORS.AMBER, values: indexed(other.series) },
          ] })}
          <p class="legend"><span class="sw teal"></span>${esc(ind.name)} <span class="sw amber"></span>${esc(other.name)} · index, 2019 = 100</p>`
        : `<p class="panel-note">Pick a second indicator to see how the two have moved since 2019 — for example GDP growth against inflation, or exports against imports.</p>`}
      </section>
    </div>
    <p class="more"><a href="#/indicators">← All indicators</a> · <a href="#/methodology">How these figures are compiled</a></p>`;
  document.getElementById("dl-csv").addEventListener("click", () => downloadCsv(`${ind.id}-2019-2025.csv`, csvFor(ind)));
  document.getElementById("compare-ind").addEventListener("change", (e) => { state.compareIndicator = e.target.value || null; rerender(); });
}

// ------------------------------------------------------------------ regions
export const REGION_METRICS = {
  hdi: { label: "Human Development Index (IPM), 2024", fmt: (v) => v.toFixed(2), better: "up" },
  poverty: { label: "Poverty rate, Sep 2024 (%)", fmt: (v) => v.toFixed(2) + "%", better: "down" },
  grdpPc: { label: "GRDP per capita, 2024 (Rp million)", fmt: (v) => v.toFixed(1), better: "up" },
  growth: { label: "GRDP growth, 2024 (%)", fmt: (v) => v.toFixed(2) + "%", better: "up" },
  pop: { label: "Population, 2024 (thousand)", fmt: (v) => v.toLocaleString("en-US"), better: "neutral" },
};

function tileColor(metric, value, min, max) {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  const good = REGION_METRICS[metric].better === "down" ? 1 - t : t;
  // red (0) -> amber (0.5) -> teal (1)
  const stops = [[194, 69, 45], [233, 161, 59], [14, 124, 107]];
  const seg = good < 0.5 ? 0 : 1;
  const f = seg === 0 ? good * 2 : (good - 0.5) * 2;
  const c = stops[seg].map((a, i) => Math.round(a + (stops[seg + 1][i] - a) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function provincesCsv() {
  const lines = ["Province,Island group,Population 2024 (thousand),GRDP per capita 2024 (Rp million),Poverty Sep 2024 (%),HDI 2024,GRDP growth 2024 (%)"];
  for (const p of PROVINCES) lines.push(`"${p.name}","${p.island}",${p.pop},${p.grdpPc},${p.poverty},${p.hdi},${p.growth}`);
  return lines.join("\n") + "\n";
}

export function viewRegions(main, state, rerender) {
  const metric = REGION_METRICS[state.regionMetric];
  const rows = PROVINCES.filter((p) => state.regionGroup === "All" || p.island === state.regionGroup);
  const vals = rows.map((p) => p[state.regionMetric]);
  const min = Math.min(...vals), max = Math.max(...vals);
  const sorted = [...rows].sort((a, b) => {
    const k = state.sortKey;
    const cmp = typeof a[k] === "string" ? a[k].localeCompare(b[k]) : a[k] - b[k];
    return state.sortDir === "asc" ? cmp : -cmp;
  });
  const islands = islandAggregates();
  const sortBtn = (key, label) => `<button type="button" class="sortbtn" data-sort="${key}">${label}${state.sortKey === key ? (state.sortDir === "asc" ? " ↑" : " ↓") : ""}</button>`;

  main.innerHTML = `
    ${hero("38 provinces", "Indonesia is governed as 38 provinces across six island groups. Compare them by development, poverty, output per person or growth — the tile view colours every province by the measure you pick, and every tile opens that province's page.", "Sources: BPS provincial PDRB, Susenas (poverty, Sep 2024) and IPM 2024 · Population 2024 in thousand")}
    <div class="toolbar">
      <label>Colour tiles by
        <select id="region-metric">
          ${Object.entries(REGION_METRICS).map(([k, m]) => `<option value="${k}"${k === state.regionMetric ? " selected" : ""}>${esc(m.label)}</option>`).join("")}
        </select>
      </label>
      <label>Island group
        <select id="region-group">
          <option value="All"${state.regionGroup === "All" ? " selected" : ""}>All island groups</option>
          ${ISLAND_GROUPS.map((g) => `<option value="${esc(g)}"${g === state.regionGroup ? " selected" : ""}>${esc(g)}</option>`).join("")}
        </select>
      </label>
      <button type="button" id="dl-provinces" class="btn">Download province table (CSV)</button>
    </div>
    <section class="section">
      <h2>Province tiles — ${esc(metric.label)}</h2>
      <p class="sub">Each tile is one province; ${metric.better === "down" ? "greener is lower (better) on this measure" : "greener is higher on this measure"}. ${rows.length} of 38 provinces shown. Click a tile for the province page.</p>
      <div class="tiles">
        ${[...rows].sort((a, b) => a.name.localeCompare(b.name)).map((p) => `
          <a class="tile" href="#/province/${provinceSlug(p.name)}" style="background:${tileColor(state.regionMetric, p[state.regionMetric], min, max)}">
            <span class="t-name">${esc(p.name)}</span>
            <span class="t-value num">${esc(metric.fmt(p[state.regionMetric]))}</span>
            <span class="t-island">${esc(p.island)}</span>
          </a>`).join("")}
      </div>
    </section>
    <section class="section">
      <h2>Island groups at a glance</h2>
      <p class="sub">Population totals and population-weighted averages, computed from the province table below (BPS 2024).</p>
      <div class="tablewrap"><table class="data">
        <thead><tr><th>Island group</th><th class="num">Provinces</th><th class="num">Population (M)</th><th class="num">GRDP per capita (Rp m)</th><th class="num">Poverty (%)</th><th class="num">HDI</th><th class="num">Growth (%)</th></tr></thead>
        <tbody>
          ${islands.map((g) => `<tr><td><strong>${esc(g.group)}</strong></td><td class="num">${g.provinces}</td><td class="num">${(g.pop / 1000).toFixed(1)}</td><td class="num">${g.grdpPc.toFixed(1)}</td><td class="num">${g.poverty.toFixed(2)}</td><td class="num">${g.hdi.toFixed(2)}</td><td class="num">${g.growth.toFixed(2)}</td></tr>`).join("")}
        </tbody>
      </table></div>
    </section>
    <section class="section">
      <h2>All provinces, ranked</h2>
      <p class="sub">Click a column heading to sort. Click a province name for its page.</p>
      <div class="tablewrap"><table class="data">
        <thead><tr>
          <th>${sortBtn("name", "Province")}</th><th>${sortBtn("island", "Island group")}</th>
          <th class="num">${sortBtn("pop", "Population (000)")}</th>
          <th class="num">${sortBtn("grdpPc", "GRDP per capita (Rp m)")}</th>
          <th class="num">${sortBtn("poverty", "Poverty (%)")}</th>
          <th class="num">${sortBtn("hdi", "HDI")}</th>
          <th class="num">${sortBtn("growth", "Growth (%)")}</th>
        </tr></thead>
        <tbody>
          ${sorted.map((p) => `<tr>
            <td><a href="#/province/${provinceSlug(p.name)}"><strong>${esc(p.name)}</strong></a></td>
            <td>${esc(p.island)}</td>
            <td class="num">${p.pop.toLocaleString("en-US")}</td>
            <td class="num">${p.grdpPc.toFixed(1)}</td>
            <td class="num">${p.poverty.toFixed(2)}</td>
            <td class="num">${p.hdi.toFixed(2)}</td>
            <td class="num">${p.growth.toFixed(2)}</td>
          </tr>`).join("")}
        </tbody>
      </table></div>
    </section>`;
  document.getElementById("region-metric").addEventListener("change", (e) => { state.regionMetric = e.target.value; rerender(); });
  document.getElementById("region-group").addEventListener("change", (e) => { state.regionGroup = e.target.value; rerender(); });
  document.getElementById("dl-provinces").addEventListener("click", () => downloadCsv("indonesia-provinces-2024.csv", provincesCsv()));
  main.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => {
    const key = b.getAttribute("data-sort");
    if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    else { state.sortKey = key; state.sortDir = key === "name" || key === "island" ? "asc" : "desc"; }
    rerender();
  }));
}

// ---------------------------------------------------------- province detail
export function viewProvince(main, state, slug) {
  const p = provinceBySlug(slug);
  if (!p) {
    main.innerHTML = `${hero("Province not found", "That province does not exist on this portal.", "")}<p><a href="#/regions">← All provinces</a></p>`;
    return;
  }
  const nat = nationalAverages();
  const group = islandAggregates().find((g) => g.group === p.island);
  const metrics = [
    { key: "pop", label: "Population, 2024", fmt: (v) => `${(v / 1000).toFixed(2)} M`, raw: (v) => v },
    { key: "grdpPc", label: "GRDP per capita, 2024", fmt: (v) => `Rp ${v.toFixed(1)} m`, raw: (v) => v },
    { key: "poverty", label: "Poverty rate, Sep 2024", fmt: (v) => `${v.toFixed(2)}%`, raw: (v) => v },
    { key: "hdi", label: "HDI (IPM), 2024", fmt: (v) => v.toFixed(2), raw: (v) => v },
    { key: "growth", label: "GRDP growth, 2024", fmt: (v) => `${v.toFixed(2)}%`, raw: (v) => v },
  ];
  const siblings = PROVINCES.filter((x) => x.island === p.island && x.name !== p.name);

  main.innerHTML = `
    <p class="crumbs"><a href="#/regions">Provinces</a> › ${esc(p.island)} › <strong>${esc(p.name)}</strong></p>
    ${hero(p.name, `${esc(p.name)} is one of ${group.provinces} provinces in the ${esc(p.island)} island group. Its 2024 figures are set against the national average and its rank among all 38 provinces below.`, "Sources: BPS provincial PDRB, Susenas (poverty, Sep 2024) and IPM 2024")}
    <section class="kpis five">
      ${metrics.map((m) => `
        <div class="kpi teal static">
          <span class="k-label">${esc(m.label)}</span>
          <span class="k-value num">${esc(m.fmt(p[m.key]))}</span>
          <span class="k-src">Rank ${provinceRank(p, m.key)} of 38 · National ${esc(m.fmt(nat[m.key]))}</span>
        </div>`).join("")}
    </section>
    <section class="panel">
      <h3>${esc(p.name)} against the national average</h3>
      <p class="src">Province (teal) vs population-weighted national average (dashed line), computed from the BPS province table, 2024. Each bar is scaled to its own measure.</p>
      ${compareBars({ rows: metrics.slice(1).map((m) => ({ label: m.label.split(",")[0], a: m.raw(p[m.key]), b: m.raw(nat[m.key]), ref: m.raw(nat[m.key]) })), colorB: CHART_COLORS.SLATE, valueFmt: (v) => v.toFixed(v < 10 ? 2 : 1) })}
      <p class="legend"><span class="sw teal"></span>${esc(p.name)} <span class="sw slate"></span>National average</p>
    </section>
    <div class="grid2">
      <section class="panel">
        <h3>${esc(p.island)} island group</h3>
        <p>${esc(p.name)} sits in a group of ${group.provinces} provinces with ${(group.pop / 1000).toFixed(1)} million people in total. The group's population-weighted averages: GRDP per capita Rp ${group.grdpPc.toFixed(1)} million, poverty ${group.poverty.toFixed(2)}%, HDI ${group.hdi.toFixed(2)}, growth ${group.growth.toFixed(2)}% (computed from the province table).</p>
        <p class="panel-note">Other provinces in the group: ${siblings.map((s) => `<a href="#/province/${provinceSlug(s.name)}">${esc(s.name)}</a>`).join(" · ")}</p>
      </section>
      <section class="panel">
        <h3>Put it side by side</h3>
        <p>Open the comparison tool with ${esc(p.name)} pre-loaded against any other province — every 2024 measure on one screen, with the national average marked.</p>
        <p><a class="btn" href="#/compare" data-compare="${esc(p.name)}">Compare ${esc(p.name)} →</a></p>
      </section>
    </div>
    <p class="more"><a href="#/regions">← All provinces</a> · <a href="#/compare">Compare provinces</a></p>`;
  const btn = main.querySelector("[data-compare]");
  if (btn) btn.addEventListener("click", () => { state.compareA = p.name; });
}

// ------------------------------------------------------------------ compare
export function viewCompare(main, state, rerender) {
  const a = PROVINCES.find((p) => p.name === state.compareA) || PROVINCES[10];
  const b = PROVINCES.find((p) => p.name === state.compareB) || PROVINCES[18];
  const nat = nationalAverages();
  const metrics = [
    { key: "pop", label: "Population (000)", fmt: (v) => v.toLocaleString("en-US") },
    { key: "grdpPc", label: "GRDP per capita (Rp m)", fmt: (v) => v.toFixed(1) },
    { key: "poverty", label: "Poverty rate (%)", fmt: (v) => v.toFixed(2) },
    { key: "hdi", label: "HDI (IPM)", fmt: (v) => v.toFixed(2) },
    { key: "growth", label: "GRDP growth (%)", fmt: (v) => v.toFixed(2) },
  ];
  const options = (sel) => PROVINCES.map((p) => `<option value="${esc(p.name)}"${p.name === sel ? " selected" : ""}>${esc(p.name)}</option>`).join("");

  main.innerHTML = `
    ${hero("Compare two provinces", "Pick any two of Indonesia's 38 provinces and read their 2024 figures side by side. The dashed line on each chart is the population-weighted national average, computed from the same BPS province table.", "Sources: BPS provincial PDRB, Susenas (poverty, Sep 2024) and IPM 2024")}
    <div class="toolbar compare-pickers">
      <label><span class="sw teal"></span> Province A
        <select id="compare-a">${options(a.name)}</select>
      </label>
      <button type="button" id="compare-swap" class="btn" aria-label="Swap provinces">⇄ Swap</button>
      <label><span class="sw amber"></span> Province B
        <select id="compare-b">${options(b.name)}</select>
      </label>
    </div>
    <section class="panel">
      <h3>${esc(a.name)} vs ${esc(b.name)}, 2024</h3>
      <p class="src">Each measure scaled to its own maximum of the two provinces and the national average.</p>
      ${compareBars({ rows: metrics.map((m) => ({ label: m.label, a: a[m.key], b: b[m.key], ref: m.key === "pop" ? null : nat[m.key] })), valueFmt: (v) => v.toLocaleString("en-US", { maximumFractionDigits: 2 }) })}
      <p class="legend"><span class="sw teal"></span>${esc(a.name)} <span class="sw amber"></span>${esc(b.name)} <span class="sw dash"></span>National average</p>
    </section>
    <div class="tablewrap"><table class="data">
      <thead><tr><th>Measure (2024)</th><th class="num">${esc(a.name)}</th><th class="num">${esc(b.name)}</th><th class="num">National average</th><th class="num">Rank of 38 (A / B)</th></tr></thead>
      <tbody>
        ${metrics.map((m) => `<tr>
          <td><strong>${esc(m.label)}</strong></td>
          <td class="num">${esc(m.fmt(a[m.key]))}</td>
          <td class="num">${esc(m.fmt(b[m.key]))}</td>
          <td class="num">${esc(m.fmt(nat[m.key]))}</td>
          <td class="num">${provinceRank(a, m.key)} / ${provinceRank(b, m.key)}</td>
        </tr>`).join("")}
      </tbody>
    </table></div>
    <p class="panel-note">${esc(a.name)} is in the ${esc(a.island)} group; ${esc(b.name)} is in the ${esc(b.island)} group. Open either province page for its full profile: <a href="#/province/${provinceSlug(a.name)}">${esc(a.name)}</a> · <a href="#/province/${provinceSlug(b.name)}">${esc(b.name)}</a>. National averages here are population-weighted means computed from the 38-province table.</p>`;
  document.getElementById("compare-a").addEventListener("change", (e) => { state.compareA = e.target.value; rerender(); });
  document.getElementById("compare-b").addEventListener("change", (e) => { state.compareB = e.target.value; rerender(); });
  document.getElementById("compare-swap").addEventListener("click", () => {
    const t = state.compareA; state.compareA = state.compareB; state.compareB = t; rerender();
  });
}

// ----------------------------------------------------------------- releases
export function viewReleases(main) {
  main.innerHTML = `
    ${hero("Latest releases", "The most recent official statistical releases behind the figures on this portal, newest first. Each release names its agency and the headline figure it published.", `${RELEASES.length} releases · BPS-Statistics Indonesia, Bank Indonesia, Ministry of Health`)}
    <div class="grid2">
      ${RELEASES.map(releaseCard).join("")}
    </div>
    <p class="more"><a href="#/">← Dashboard</a> · <a href="#/methodology">Sources &amp; methods</a></p>`;
}

// -------------------------------------------------------------- methodology
export function viewMethodology(main) {
  const agencies = [...new Set(INDICATORS.map((i) => i.source.split(",")[0]))];
  main.innerHTML = `
    ${hero("Sources & methods", "Where every figure on this portal comes from, how the series are defined, and what is computed rather than published. Nothing here is fetched at runtime: the dataset is embedded in the site's own files.", "Dataset frozen 28 November 2026 · 2025 values are the latest official estimates then available")}
    <section class="section">
      <h2>Source agencies</h2>
      <p class="sub">Every indicator page names its exact source. The agencies behind this portal:</p>
      <ul class="agencies">
        <li><strong>BPS-Statistics Indonesia</strong> — national accounts, CPI, Sakernas labour survey, Susenas socio-economic survey, population census and projections, foreign trade, IPM, rice production (KSA), tourism and provincial PDRB.</li>
        <li><strong>Bank Indonesia</strong> — foreign exchange reserves and the BI policy rate.</li>
        <li><strong>Ministry of Health</strong> — Indonesian Nutrition Status Survey (SSGI) stunting prevalence.</li>
        <li><strong>APJII</strong> — internet penetration survey.</li>
        <li><strong>Ministry of Energy and Mineral Resources (ESDM)</strong> — electrification ratio.</li>
        <li><strong>World Bank WDI</strong> — US-dollar conversion of GDP and GDP per capita.</li>
      </ul>
      <p class="panel-note">Agencies cited on indicator pages: ${agencies.map(esc).join(" · ")}.</p>
    </section>
    <section class="section">
      <h2>Definitions, indicator by indicator</h2>
      <p class="sub">The same definitions shown on each indicator page, collected for reference.</p>
      <div class="tablewrap"><table class="data">
        <thead><tr><th>Indicator</th><th>Unit</th><th>Definition</th><th>Source</th></tr></thead>
        <tbody>
          ${INDICATORS.map((ind) => `<tr>
            <td><a href="#/indicator/${ind.id}"><strong>${esc(ind.name)}</strong></a></td>
            <td>${esc(ind.unit)}</td>
            <td>${esc(ind.definition)}</td>
            <td class="src-cell">${esc(ind.source)}</td>
          </tr>`).join("")}
        </tbody>
      </table></div>
    </section>
    <section class="section">
      <h2>Computed figures</h2>
      <p class="sub">Three kinds of figure on this site are computed from the published tables above, and are labelled as computed wherever they appear:</p>
      <ul class="agencies">
        <li><strong>Merchandise trade balance</strong> — exports minus imports for each year, from the BPS foreign-trade series.</li>
        <li><strong>Island-group aggregates and national averages</strong> — population totals and population-weighted means over the 38-province table (2024).</li>
        <li><strong>Province rankings and indexed comparisons</strong> — each province's rank among 38 on a measure, and indicator series re-based to 2019 = 100 for the comparison chart.</li>
      </ul>
      <p>Province figures are the 2024 vintage: population in thousand (BPS projection), GRDP per capita at current prices (Rp million), poverty from Susenas September 2024, HDI (IPM) 2024, and GRDP growth 2024. National series run 2019–2025; where a 2025 figure is an estimate or a mid-year round, the indicator page says so.</p>
    </section>
    <section class="section">
      <h2>About this portal</h2>
      <p>DataNusantara is an independent presentation of official Indonesian statistics, built as a single offline site: every page, chart and table is rendered in your browser from the dataset embedded in these files, so it works with no network connection. Figures are reproduced from the agencies above; if a figure here disagrees with the agency's latest release, the agency's release governs.</p>
    </section>`;
}
