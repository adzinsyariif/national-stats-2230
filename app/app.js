// DataNusantara — hash router and shared state. Views live in views.js;
// this file owns navigation, the global year picker and the header search.

import { YEARS, LATEST_YEAR } from "./data.js";
import {
  viewDashboard, viewIndicators, viewIndicator, viewRegions,
  viewProvince, viewCompare, viewReleases, viewMethodology,
} from "./views.js";

const main = document.getElementById("main");
const yearSelect = document.getElementById("global-year");
const searchInput = document.getElementById("global-search");

const state = {
  year: LATEST_YEAR,
  query: "",
  category: "All",
  regionMetric: "hdi",
  regionGroup: "All",
  sortKey: "hdi",
  sortDir: "desc",
  compareA: "Jakarta",
  compareB: "East Nusa Tenggara",
  compareIndicator: null,
};

function setNav(routeName) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.getAttribute("data-nav") === routeName) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/").filter(Boolean);
  const rerender = () => route();
  window.scrollTo(0, 0);

  if (parts.length === 0) {
    setNav("home");
    viewDashboard(main, state);
  } else if (parts[0] === "indicators") {
    setNav("indicators");
    viewIndicators(main, state, rerender);
  } else if (parts[0] === "indicator" && parts[1]) {
    setNav("indicators");
    viewIndicator(main, state, parts[1], rerender);
  } else if (parts[0] === "regions") {
    setNav("regions");
    viewRegions(main, state, rerender);
  } else if (parts[0] === "province" && parts[1]) {
    setNav("regions");
    viewProvince(main, state, parts[1]);
  } else if (parts[0] === "compare") {
    setNav("compare");
    viewCompare(main, state, rerender);
  } else if (parts[0] === "releases") {
    setNav("releases");
    viewReleases(main);
  } else if (parts[0] === "methodology") {
    setNav("methodology");
    viewMethodology(main);
  } else {
    setNav("home");
    viewDashboard(main, state);
  }
  main.focus({ preventScroll: true });
}

function init() {
  yearSelect.innerHTML = YEARS.map((y) => `<option value="${y}"${y === state.year ? " selected" : ""}>${y}${y === LATEST_YEAR ? " (latest)" : ""}</option>`).join("");
  yearSelect.addEventListener("change", () => {
    state.year = Number(yearSelect.value);
    route();
  });
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    if ((location.hash || "#/") !== "#/indicators") {
      location.hash = "#/indicators";
    } else {
      route();
      const again = document.getElementById("ind-search");
      if (again) { again.value = state.query; }
    }
  });
  window.addEventListener("hashchange", route);
  route();
}

init();
