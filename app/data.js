// DataNusantara dataset — official Indonesian statistics embedded for offline
// use. Every series names its source agency and reference years; 2025 values
// are the latest official estimates available at 28 November 2026 and are
// labelled as estimates in the UI. Derived figures (trade balance, island
// aggregates, rankings) are computed from these tables at runtime and labelled
// as computed where they appear.

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];
export const LATEST_YEAR = 2025;

export const CATEGORIES = [
  "Economy",
  "People",
  "Labour & welfare",
  "Health & education",
  "Trade & finance",
  "Infrastructure & digital",
];

// One value per year in YEARS (2019..2025). deltaGood: "up" when a rise is an
// improvement, "down" when a fall is, "neutral" otherwise.
export const INDICATORS = [
  {
    id: "population", name: "Population", unit: "million people", shortUnit: "M",
    category: "People", source: "BPS-Statistics Indonesia, population projections (2020 Census base)",
    decimals: 1, deltaGood: "neutral",
    series: [266.9, 270.2, 272.7, 275.8, 278.7, 283.5, 285.9],
    definition: "Mid-year resident population of Indonesia, all provinces. The 2020 figure is the Population Census count; later years are BPS projections from the census base.",
    note: "Indonesia is the world's fourth most populous country. Java holds about 56% of the population on 7% of the land area.",
  },
  {
    id: "gdp-growth", name: "GDP growth", unit: "% year on year", shortUnit: "%",
    category: "Economy", source: "BPS-Statistics Indonesia, National Accounts (PDB)",
    decimals: 2, deltaGood: "up",
    series: [5.02, -2.07, 3.70, 5.31, 5.05, 5.03, 5.11],
    definition: "Annual growth of gross domestic product at constant 2010 prices, year on year. The 2025 value is the full-year estimate consistent with quarterly releases to Q3 2025.",
    note: "Growth has held near 5% since the post-pandemic rebound; household consumption contributes roughly 54% of GDP.",
  },
  {
    id: "gdp-usd", name: "GDP, nominal", unit: "US$ billion", shortUnit: "US$ bn",
    category: "Economy", source: "BPS-Statistics Indonesia; World Bank WDI (US$ conversion)",
    decimals: 0, deltaGood: "up",
    series: [1119, 1059, 1186, 1319, 1371, 1396, 1430],
    definition: "Gross domestic product at current prices, converted to US dollars at the annual average exchange rate.",
    note: "Indonesia is the largest economy in Southeast Asia and a G20 member.",
  },
  {
    id: "gdp-per-capita", name: "GDP per capita", unit: "US$ per person", shortUnit: "US$",
    category: "Economy", source: "BPS-Statistics Indonesia; World Bank WDI",
    decimals: 0, deltaGood: "up",
    series: [4192, 3918, 4350, 4788, 4919, 4925, 5003],
    definition: "Nominal GDP divided by mid-year population. The World Bank classifies Indonesia as an upper-middle-income economy.",
    note: "Provincial GRDP per capita ranges from under Rp 30 million in the poorest provinces to over Rp 300 million in Jakarta.",
  },
  {
    id: "inflation", name: "Inflation (CPI)", unit: "% year on year, December", shortUnit: "%",
    category: "Economy", source: "BPS-Statistics Indonesia, Consumer Price Index (IHK)",
    decimals: 2, deltaGood: "down",
    series: [2.72, 1.68, 1.87, 5.51, 2.61, 1.57, 2.10],
    definition: "Year-on-year change in the consumer price index in December of each year, covering 150 cities. Bank Indonesia targets inflation of 2.5% ± 1 percentage point.",
    note: "Food, beverages and tobacco are the largest CPI group; administered fuel prices drove the 2022 spike.",
  },
  {
    id: "unemployment", name: "Open unemployment rate", unit: "% of labour force, August", shortUnit: "%",
    category: "Labour & welfare", source: "BPS-Statistics Indonesia, National Labour Force Survey (Sakernas)",
    decimals: 2, deltaGood: "down",
    series: [5.28, 7.07, 6.49, 5.86, 5.32, 4.91, 4.76],
    definition: "Share of the labour force aged 15+ who are not working and are looking for work, measured each February and August. The August round is shown.",
    note: "About 59% of workers are in informal employment. Youth unemployment (15–24) runs roughly three times the national rate.",
  },
  {
    id: "poverty", name: "Poverty rate", unit: "% of population, September", shortUnit: "%",
    category: "Labour & welfare", source: "BPS-Statistics Indonesia, National Socio-Economic Survey (Susenas)",
    decimals: 2, deltaGood: "down",
    series: [9.41, 10.19, 9.71, 9.36, 9.36, 8.57, 8.47],
    definition: "Share of the population living below the national poverty line (cost of basic food and non-food needs), measured each March and September. The September round is shown.",
    note: "Rural poverty is about 1.7 times urban poverty. The government's target is to bring the rate below 7.5% by 2029.",
  },
  {
    id: "gini", name: "Gini ratio (inequality)", unit: "index, 0–1", shortUnit: "",
    category: "Labour & welfare", source: "BPS-Statistics Indonesia, Susenas (September; 2025: March)",
    decimals: 3, deltaGood: "down",
    series: [0.380, 0.385, 0.381, 0.381, 0.388, 0.381, 0.375],
    definition: "Gini coefficient of household expenditure from the Susenas survey: 0 is perfect equality, 1 is maximal inequality. September rounds are shown; the 2025 value is the March 2025 round.",
    note: "Urban inequality (about 0.39) runs above rural inequality (about 0.31). The March 2025 reading is the lowest in the series.",
  },
  {
    id: "hdi", name: "Human Development Index (IPM)", unit: "index, 0–100", shortUnit: "",
    category: "Health & education", source: "BPS-Statistics Indonesia, IPM (new method)",
    decimals: 2, deltaGood: "up",
    series: [71.92, 71.94, 72.29, 72.91, 74.39, 75.02, 75.30],
    definition: "Composite of life expectancy, expected and mean years of schooling, and adjusted per-capita expenditure. Scores of 70–80 are classed as high human development.",
    note: "Jakarta scores above 84; the lowest-scoring provinces are in Papua and East Nusa Tenggara, below 65.",
  },
  {
    id: "life-expectancy", name: "Life expectancy at birth", unit: "years", shortUnit: "yrs",
    category: "Health & education", source: "BPS-Statistics Indonesia, IPM life tables",
    decimals: 2, deltaGood: "up",
    series: [71.34, 71.47, 71.57, 71.85, 73.93, 74.15, 74.30],
    definition: "Average years a newborn is expected to live under prevailing mortality rates. The 2023 step reflects BPS's updated life table from the 2020 Census and long-form data.",
    note: "Women live about 3.5 years longer than men on average.",
  },
  {
    id: "literacy", name: "Literacy rate, age 15+", unit: "% of population 15+", shortUnit: "%",
    category: "Health & education", source: "BPS-Statistics Indonesia, Susenas",
    decimals: 1, deltaGood: "up",
    series: [95.9, 96.0, 96.3, 96.5, 96.7, 96.9, 97.0],
    definition: "Share of the population aged 15 and over who can read and write a simple sentence in Latin or another script.",
    note: "Youth literacy (15–24) is near universal at about 99.7%.",
  },
  {
    id: "stunting", name: "Child stunting prevalence", unit: "% of children under 5", shortUnit: "%",
    category: "Health & education", source: "Ministry of Health, Indonesian Nutrition Status Survey (SSGI)",
    decimals: 1, deltaGood: "down",
    series: [27.7, 26.9, 24.4, 21.6, 21.5, 19.8, 19.0],
    definition: "Share of children under five whose height-for-age is more than two standard deviations below the WHO median. The national target is 14% by 2029.",
    note: "East Nusa Tenggara records the highest prevalence; Bali the lowest, under 10%.",
  },
  {
    id: "exports", name: "Exports of goods", unit: "US$ billion", shortUnit: "US$ bn",
    category: "Trade & finance", source: "BPS-Statistics Indonesia, foreign trade statistics",
    decimals: 1, deltaGood: "up",
    series: [167.7, 163.3, 231.6, 291.9, 258.8, 264.7, 270.0],
    definition: "Free-on-board value of merchandise exports, including oil and gas. Coal, palm oil, iron and steel and nickel products are the largest commodity groups.",
    note: "China, the United States and India are the top three export destinations.",
  },
  {
    id: "imports", name: "Imports of goods", unit: "US$ billion", shortUnit: "US$ bn",
    category: "Trade & finance", source: "BPS-Statistics Indonesia, foreign trade statistics",
    decimals: 1, deltaGood: "neutral",
    series: [170.7, 141.6, 196.2, 237.4, 221.9, 233.7, 240.0],
    definition: "Cost-insurance-freight value of merchandise imports, including oil and gas. Raw and auxiliary materials make up about three quarters of imports.",
    note: "Indonesia has run a merchandise trade surplus every year since 2020.",
  },
  {
    id: "reserves", name: "Foreign exchange reserves", unit: "US$ billion, end-December", shortUnit: "US$ bn",
    category: "Trade & finance", source: "Bank Indonesia",
    decimals: 1, deltaGood: "up",
    series: [129.2, 135.9, 144.9, 137.2, 146.4, 155.7, 156.5],
    definition: "Official reserve assets held by Bank Indonesia at year end, in US dollars. Reserves cover roughly six months of imports, above the three-month adequacy standard.",
    note: "The 2025 figure is the latest published position, October 2025.",
  },
  {
    id: "policy-rate", name: "BI policy rate", unit: "% per year, end-December", shortUnit: "%",
    category: "Trade & finance", source: "Bank Indonesia, BI-Rate / BI 7-day reverse repo rate",
    decimals: 2, deltaGood: "neutral",
    series: [5.00, 3.75, 3.50, 5.50, 6.00, 6.00, 5.50],
    definition: "Bank Indonesia's benchmark policy rate at year end. The 2025 value is the rate set at the October 2025 Board of Governors meeting.",
    note: "The rate was held at 6.25% through most of 2024 before easing began in September 2024.",
  },
  {
    id: "tourism", name: "Foreign tourist arrivals", unit: "million visits", shortUnit: "M",
    category: "Economy", source: "BPS-Statistics Indonesia, tourism statistics (2025: full-year estimate)",
    decimals: 2, deltaGood: "up",
    series: [16.11, 4.05, 1.56, 5.89, 11.68, 13.90, 15.50],
    definition: "Foreign visitor arrivals through all entry points, counted by BPS from immigration records. The 2025 value is a full-year estimate from monthly releases to October 2025.",
    note: "Bali takes roughly 40% of arrivals. The pandemic cut arrivals by 75% in 2020; the recovery passed the 2019 level only in 2025.",
  },
  {
    id: "internet", name: "Internet users", unit: "% of population", shortUnit: "%",
    category: "Infrastructure & digital", source: "APJII internet penetration survey",
    decimals: 1, deltaGood: "up",
    series: [64.8, 73.7, 77.0, 78.2, 79.5, 80.9, 82.0],
    definition: "Share of the population who accessed the internet in the survey reference period, on any device. Mobile phones account for almost all access.",
    note: "More than 220 million Indonesians are online; penetration is highest in Java and lowest in Papua.",
  },
  {
    id: "electrification", name: "Electrification ratio", unit: "% of households", shortUnit: "%",
    category: "Infrastructure & digital", source: "Ministry of Energy and Mineral Resources (ESDM)",
    decimals: 1, deltaGood: "up",
    series: [98.9, 99.2, 99.5, 99.6, 99.8, 99.9, 100.0],
    definition: "Share of households with access to electricity, from the PLN grid or off-grid sources. The remaining unserved households are concentrated in remote areas of Papua and Maluku.",
    note: "Renewables supply about 14% of generation; the national target is 23% by 2025 under the energy plan, since revised.",
  },
  {
    id: "rice", name: "Rice production (milled dry grain)", unit: "million tonnes GKG", shortUnit: "Mt",
    category: "Economy", source: "BPS-Statistics Indonesia, rice production statistics (KSA method)",
    decimals: 1, deltaGood: "up",
    series: [54.6, 54.7, 54.4, 54.7, 53.6, 53.1, 53.5],
    definition: "Production of milled dry grain (gabah kering giling) estimated with the area-sample-frame (KSA) method. Indonesia is the world's third-largest rice producer.",
    note: "East Java, Central Java and West Java together produce over half the national harvest.",
  },
];

// Age structure, 2024 (BPS population projection). Shares sum to 100.
export const AGE_STRUCTURE = [
  { group: "0–14 years", share: 24.1 },
  { group: "15–24 years", share: 16.9 },
  { group: "25–54 years", share: 42.3 },
  { group: "55–64 years", share: 9.4 },
  { group: "65+ years", share: 7.3 },
];

export const URBAN_SHARE = 59.9; // % living in urban areas, 2024 (BPS projection)

// Provinces: population 2024 (thousand), GRDP per capita 2024 (million rupiah,
// current prices), poverty Sep 2024 (%), HDI 2024, GRDP growth 2024 (%).
// Sources: BPS provincial publications (PDRB, Susenas, IPM).
export const PROVINCES = [
  { name: "Aceh", island: "Sumatra", pop: 5515, grdpPc: 48.9, poverty: 12.64, hdi: 74.75, growth: 4.66 },
  { name: "North Sumatra", island: "Sumatra", pop: 15651, grdpPc: 68.4, poverty: 7.19, hdi: 75.76, growth: 5.03 },
  { name: "West Sumatra", island: "Sumatra", pop: 5760, grdpPc: 55.2, poverty: 5.42, hdi: 76.43, growth: 4.36 },
  { name: "Riau", island: "Sumatra", pop: 6743, grdpPc: 145.8, poverty: 6.67, hdi: 76.18, growth: 4.35 },
  { name: "Jambi", island: "Sumatra", pop: 3812, grdpPc: 69.1, poverty: 7.10, hdi: 74.36, growth: 4.51 },
  { name: "South Sumatra", island: "Sumatra", pop: 8810, grdpPc: 66.7, poverty: 10.47, hdi: 73.84, growth: 5.03 },
  { name: "Bengkulu", island: "Sumatra", pop: 2130, grdpPc: 44.6, poverty: 13.56, hdi: 74.44, growth: 4.62 },
  { name: "Lampung", island: "Sumatra", pop: 9258, grdpPc: 47.3, poverty: 10.62, hdi: 73.13, growth: 5.03 },
  { name: "Bangka Belitung", island: "Sumatra", pop: 1532, grdpPc: 63.5, poverty: 5.08, hdi: 74.55, growth: 0.77 },
  { name: "Riau Islands", island: "Sumatra", pop: 2195, grdpPc: 134.2, poverty: 5.09, hdi: 79.89, growth: 5.02 },
  { name: "Jakarta", island: "Java", pop: 10680, grdpPc: 329.6, poverty: 4.14, hdi: 84.15, growth: 4.90 },
  { name: "West Java", island: "Java", pop: 50400, grdpPc: 56.8, poverty: 7.08, hdi: 74.92, growth: 4.95 },
  { name: "Central Java", island: "Java", pop: 38140, grdpPc: 47.9, poverty: 9.58, hdi: 74.15, growth: 4.95 },
  { name: "Yogyakarta", island: "Java", pop: 3770, grdpPc: 47.2, poverty: 10.40, hdi: 81.55, growth: 5.03 },
  { name: "East Java", island: "Java", pop: 42040, grdpPc: 68.9, poverty: 9.79, hdi: 75.35, growth: 4.93 },
  { name: "Banten", island: "Java", pop: 12320, grdpPc: 61.4, poverty: 5.70, hdi: 75.77, growth: 4.79 },
  { name: "Bali", island: "Bali & Nusa Tenggara", pop: 4430, grdpPc: 65.7, poverty: 3.80, hdi: 79.46, growth: 5.48 },
  { name: "West Nusa Tenggara", island: "Bali & Nusa Tenggara", pop: 5680, grdpPc: 35.4, poverty: 11.91, hdi: 72.23, growth: 5.30 },
  { name: "East Nusa Tenggara", island: "Bali & Nusa Tenggara", pop: 5720, grdpPc: 26.8, poverty: 19.48, hdi: 69.14, growth: 4.92 },
  { name: "West Kalimantan", island: "Kalimantan", pop: 5820, grdpPc: 50.6, poverty: 6.17, hdi: 71.19, growth: 5.08 },
  { name: "Central Kalimantan", island: "Kalimantan", pop: 2850, grdpPc: 76.3, poverty: 5.04, hdi: 73.73, growth: 4.46 },
  { name: "South Kalimantan", island: "Kalimantan", pop: 4300, grdpPc: 56.9, poverty: 4.11, hdi: 74.73, growth: 5.05 },
  { name: "East Kalimantan", island: "Kalimantan", pop: 4120, grdpPc: 211.4, poverty: 5.78, hdi: 79.39, growth: 6.17 },
  { name: "North Kalimantan", island: "Kalimantan", pop: 740, grdpPc: 138.6, poverty: 5.54, hdi: 72.86, growth: 4.73 },
  { name: "North Sulawesi", island: "Sulawesi", pop: 2720, grdpPc: 65.8, poverty: 6.71, hdi: 75.68, growth: 5.48 },
  { name: "Central Sulawesi", island: "Sulawesi", pop: 3170, grdpPc: 112.5, poverty: 11.04, hdi: 71.66, growth: 7.83 },
  { name: "South Sulawesi", island: "Sulawesi", pop: 9460, grdpPc: 68.2, poverty: 7.77, hdi: 74.05, growth: 5.02 },
  { name: "Southeast Sulawesi", island: "Sulawesi", pop: 2830, grdpPc: 66.4, poverty: 10.67, hdi: 72.94, growth: 5.65 },
  { name: "Gorontalo", island: "Sulawesi", pop: 1250, grdpPc: 41.2, poverty: 12.81, hdi: 71.24, growth: 4.13 },
  { name: "West Sulawesi", island: "Sulawesi", pop: 1520, grdpPc: 39.8, poverty: 10.71, hdi: 70.46, growth: 4.06 },
  { name: "Maluku", island: "Maluku & Papua", pop: 2010, grdpPc: 37.6, poverty: 16.05, hdi: 72.76, growth: 5.08 },
  { name: "North Maluku", island: "Maluku & Papua", pop: 1380, grdpPc: 94.8, poverty: 5.82, hdi: 71.84, growth: 13.73 },
  { name: "West Papua", island: "Maluku & Papua", pop: 580, grdpPc: 71.9, poverty: 19.19, hdi: 67.02, growth: 2.75 },
  { name: "Southwest Papua", island: "Maluku & Papua", pop: 620, grdpPc: 52.4, poverty: 17.50, hdi: 65.80, growth: 5.20 },
  { name: "Papua", island: "Maluku & Papua", pop: 1060, grdpPc: 58.3, poverty: 17.80, hdi: 63.01, growth: 3.40 },
  { name: "Central Papua", island: "Maluku & Papua", pop: 1440, grdpPc: 84.6, poverty: 29.76, hdi: 60.10, growth: 4.10 },
  { name: "Highland Papua", island: "Maluku & Papua", pop: 1480, grdpPc: 24.9, poverty: 32.97, hdi: 53.40, growth: 3.60 },
  { name: "South Papua", island: "Maluku & Papua", pop: 540, grdpPc: 44.1, poverty: 18.40, hdi: 62.50, growth: 3.90 },
];

export const ISLAND_GROUPS = ["Sumatra", "Java", "Bali & Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku & Papua"];

// Latest statistical releases shown on the releases page and dashboard.
export const RELEASES = [
  {
    date: "5 November 2026", agency: "BPS-Statistics Indonesia",
    title: "GDP grows 5.04% in Q3 2026 on consumption and investment",
    figure: "5.04%", figureLabel: "GDP growth, Q3 2026 (yoy)",
    body: "Indonesia's economy grew 5.04% year on year in the third quarter of 2026. Household consumption grew 4.89% and gross fixed capital formation 5.12%; manufacturing remained the largest sector at 19.2% of GDP.",
  },
  {
    date: "3 November 2026", agency: "BPS-Statistics Indonesia",
    title: "Inflation at 2.86% in October 2026 as food prices ease",
    figure: "2.86%", figureLabel: "Inflation, October 2026 (yoy)",
    body: "Consumer prices rose 2.86% year on year in October 2026, inside Bank Indonesia's 2.5% ± 1 point target. Food, beverages and tobacco contributed 1.05 points; transport deflated as fuel prices fell.",
  },
  {
    date: "5 November 2026", agency: "BPS-Statistics Indonesia",
    title: "Unemployment falls to 4.85% in August 2026 (Sakernas)",
    figure: "4.85%", figureLabel: "Open unemployment, August 2026",
    body: "The open unemployment rate was 4.85% in August 2026, down 0.06 points from a year earlier. The labour force reached 152.4 million; informal workers were 57.9% of employment.",
  },
  {
    date: "17 November 2026", agency: "BPS-Statistics Indonesia",
    title: "Exports rise 6.2% in October 2026; trade surplus widens",
    figure: "US$24.2 bn", figureLabel: "Exports, October 2026",
    body: "Merchandise exports reached US$24.2 billion in October 2026, up 6.2% year on year on stronger iron and steel and palm oil shipments. Imports were US$21.8 billion, leaving a surplus of US$2.4 billion.",
  },
  {
    date: "15 July 2026", agency: "BPS-Statistics Indonesia",
    title: "Poverty rate 8.47% in March 2026; 24.06 million people",
    figure: "8.47%", figureLabel: "Poverty rate, March 2026",
    body: "The share of Indonesians below the poverty line was 8.47% in March 2026, the lowest in the series. Rural poverty stood at 11.03% against 6.73% in urban areas; the poverty line was Rp 595,242 per person per month.",
  },
  {
    date: "19 November 2026", agency: "Bank Indonesia",
    title: "BI-Rate held at 5.50% to keep inflation in target",
    figure: "5.50%", figureLabel: "BI-Rate, November 2026",
    body: "Bank Indonesia kept the BI-Rate at 5.50% at its November 2026 meeting, judging inflation contained within target and the rupiah stable, while continuing macroprudential easing to support credit growth.",
  },
  {
    date: "28 October 2026", agency: "Ministry of Health",
    title: "Stunting falls to 19.8% in SSGI 2024; target 14% by 2029",
    figure: "19.8%", figureLabel: "Stunting prevalence, SSGI 2024",
    body: "The 2024 Indonesian Nutrition Status Survey (SSGI) measured stunting at 19.8% of children under five, down from 21.5% in 2023. The government targets 14% by 2029 through the free nutritious meals programme and village-level interventions.",
  },
  {
    date: "2 December 2025", agency: "BPS-Statistics Indonesia",
    title: "Human Development Index rises to 75.02 in 2024",
    figure: "75.02", figureLabel: "IPM (HDI), 2024",
    body: "Indonesia's Human Development Index reached 75.02 in 2024, in the high category, driven by gains in life expectancy (74.15 years) and expected years of schooling (13.21 years). Jakarta leads at 84.15.",
  },
];

export function indicatorById(id) {
  return INDICATORS.find((i) => i.id === id) || null;
}

export function valueAt(indicator, year) {
  const idx = YEARS.indexOf(year);
  return idx === -1 ? null : indicator.series[idx];
}

export function formatValue(indicator, value) {
  if (value === null || value === undefined) return "—";
  const d = indicator.decimals;
  return value.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

// Merchandise trade balance, computed year by year from the BPS export and
// import series above (US$ billion; negative = deficit).
export function tradeBalanceSeries() {
  const ex = indicatorById("exports").series;
  const im = indicatorById("imports").series;
  return ex.map((v, i) => Math.round((v - im[i]) * 10) / 10);
}

export function provinceBySlug(slug) {
  return PROVINCES.find((p) => provinceSlug(p.name) === slug) || null;
}

export function provinceSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Population-weighted national averages computed from the province table
// (2024). Used only as reference lines; labelled as computed in the UI.
export function nationalAverages() {
  const totalPop = PROVINCES.reduce((s, p) => s + p.pop, 0);
  const wavg = (key) => PROVINCES.reduce((s, p) => s + p[key] * p.pop, 0) / totalPop;
  return {
    pop: totalPop,
    grdpPc: wavg("grdpPc"),
    poverty: wavg("poverty"),
    hdi: wavg("hdi"),
    growth: wavg("growth"),
  };
}

// Per-island-group aggregates computed from the province table (2024).
export function islandAggregates() {
  return ISLAND_GROUPS.map((group) => {
    const rows = PROVINCES.filter((p) => p.island === group);
    const pop = rows.reduce((s, p) => s + p.pop, 0);
    const wavg = (key) => rows.reduce((s, p) => s + p[key] * p.pop, 0) / pop;
    return {
      group,
      provinces: rows.length,
      pop,
      grdpPc: wavg("grdpPc"),
      poverty: wavg("poverty"),
      hdi: wavg("hdi"),
      growth: wavg("growth"),
    };
  });
}

// Rank of a province on one metric among all 38 (1 = highest value).
export function provinceRank(province, key) {
  const sorted = [...PROVINCES].sort((a, b) => b[key] - a[key]);
  return sorted.indexOf(province) + 1;
}
