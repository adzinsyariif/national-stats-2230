# DataNusantara — Indonesia in Numbers

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/adzinsyariif/national-stats-2230/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/adzinsyariif/national-stats-2230/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

An offline national statistics portal for Indonesia: 18 headline indicators
(2019–2025) with charts, definitions and CSV downloads, all 38 provinces in a
colour-tile view and sortable table, latest official releases, and a sources
& methods page. Every figure carries its reference year and source agency.

Data sources: BPS-Statistics Indonesia (population, GDP, CPI, Sakernas,
Susenas, IPM, trade, rice), Bank Indonesia (reserves, policy rate), Ministry
of Health SSGI (stunting), APJII (internet), ESDM (electrification), World
Bank WDI (US$ conversions). The dataset is embedded in `app/data.js`; the
site makes no network requests and works on desktop and phone.

Run locally: `node serve.ts` then open http://localhost:8080.
Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Build log: v1 dashboard + indicator pages; v2 province tiles/table and
releases after screenshot review; v3 phone-layout and contrast fixes from
the 390px captures.
