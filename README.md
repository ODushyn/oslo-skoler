# Skolekartet — Norwegian Schools Performance Map

Live at **[skolekartet.no](https://skolekartet.no)**

---

## 1. Introduction

Skolekartet is an interactive map that visualises Norwegian school performance based on results from the national standardised tests (_Nasjonale Prøver_) published by UDIR (Utdanningsdirektoratet).

### Goal

To give parents, students, and anyone interested a clear, geographic overview of how schools perform — making it easy to compare schools across a municipality or the whole country, and to spot trends over multiple years.

### Main Features

- **Interactive map** with a colour-coded marker for every Norwegian school that has data
- **Two school types** displayed: barneskole (5. trinn) and ungdomsskole
- **Colour scale** based on the official national average (50 ± 10):
  - 🔴 **Red** `< 45` — significantly below national average
  - 🟠 **Orange** `45–49.26` — below the average of the schools (49.26)
  - 🟢 **Light green** `49.26–55` — above the average of the schools
  - 🟢 **Dark green** `≥ 55` — significantly above national average
  - ⚪ **Grey** — no data available
- **School popup** showing current-year scores (Engelsk, Lesing, Regning) plus a year-by-year history table
- **Search** by school name across all schools
- **Legend panel** with explanation of the colour scale and school-district (_skolekrets_) links
- **Feedback**: the page `tilbakemelding.html` (Formspree) and the question "Fant du det du lette etter?" on every page
- **Multi-year support** — new data for each school year is added on top; previous years stay as historical data in every popup

---

## 2. Implementation Details

### Data Source

All national test results come from **Udir's statistikkbank** (Utdanningsdirektoratet, NLOD). Data is exported as CSV and covers:

- `Engelsk` — English test score
- `Lesing` — Reading test score
- `Regning` — Mathematics test score

Scores are on the official national scale where **the 2022 national average was set to 50** and the standard deviation to 10.

Two separate exports are used each year:
- `Nasjonale_proever_5._trinn.csv` — barneskole (grade 5)
- `Nasjonale_proever_ungdomstrinn.csv` — ungdomsskole

Raw exports are stored in `source-data/`, processed files (with geocoded coordinates) in `processed-data/`.

### School Positions (open data only)

School positions come from open, official sources, matched by the organisation number in the raw Udir files (`school_locations.py`, cached in `cached-data/school-locations.json`, refresh with `python school_locations.py --refresh`):

1. Geonorge "Grunnskoler" WFS (data from Udir, CC BY 4.0) – almost all schools
2. Nasjonalt skoleregister coordinate (NLOD)
3. Kartverket address API with the school address from NSR (CC BY 4.0)
4. OpenStreetMap Nominatim (ODbL)

Schools without an open position are left out of the map. The old `cached-data/skoler-geo-coordinates.csv` (and the lat/lng columns in `processed-data/`) are **not** used for the map: part of that cache was filled with Google geocoding, which is not open data.

### Owner Type and Profile (NSR)

Each school is matched by name and kommune to **Udir's Nasjonalt skoleregister** ([data-nsr.udir.no](https://data-nsr.udir.no), NLOD licence) to get its owner type (*offentlig* / *privat*). The register is cached in `cached-data/nsr-skoler.json`; refresh it with `python nsr.py --refresh`. Schools without a match (about 2%) have no owner type.

NSR does not publish why a private school was approved (religious, pedagogical, international …), so the **profile** filter (Montessori, Steiner, Kristen, Internasjonal, Toppidrett, Realfag) is derived from the school name in `nsr.py` and can miss schools whose name does not say it.

A school that has both levels (1–10) appears in both UDIR exports and gets one entry per level, so its 5th-grade results are kept.

### Trivsel and School Photos

- **Trivsel** comes from Elevundersøkelsen via Udir's statistikkbank API (table 148, NLOD): the average answer to "Trives du på skolen?" (1–5), 7. trinn for barneskole and 10. trinn for ungdomsskole, matched by organisation number. Cached in `cached-data/trivsel.json`; refresh with `python elevundersokelsen.py --refresh`.
- **Lærertetthet, pupil numbers and forsterket opplæring i norsk** come from GSI via Udir's statistics portal (open without login, NLOD): since 2021–22 from the table «GSI_GSK» Udir moved GSI to in 2026, the years before from the old table «GSI»; every school year since 2014–15, for each school, its kommune and the country. Cached in `cached-data/gsi.json`; refresh with `python gsi.py --refresh` (new numbers come in December).
- **Målform** (bokmål or nynorsk, for the filter) comes from Nasjonalt skoleregister, one school at a time (`data-nsr.udir.no/v4/enhet/<orgnr>`, NLOD), since the list of all units does not have it. Cached in `cached-data/maalform.json`; `python maalform.py` asks only for schools not in the cache yet, `--refresh` asks again for all.
- **Photos** come from Wikimedia Commons, found via Wikidata (schools with organisation number and image). Each photo is shown with author, licence and a link to the file. Cached in `cached-data/school-photos.json`; refresh with `python photos.py --refresh`.
- **Flere bilder (more photos, approved by hand).** `python photo_search.py` searches Commons by the school's name for schools with fewer than eight photos. A file is kept only when its title has the school's whole name, the kommune is named in the title, description or categories, it is a photo (not a map, logo or plan) and its licence is known. Results are cached in `cached-data/photo-candidates.json` (a new run only searches schools not searched yet; `--refresh` searches all again). Nothing from the search is shown on the site until a person approves it: with `python3 dev_server.py` running, open http://localhost:8000/review/bilder.html (written by `python photo_search.py --review`; the `review/` folder is git-ignored and never published), press «Godkjenn» or «Avvis» on each photo, and the choice is saved at once in `cached-data/photo-review.json`. Then run `python school_details.py`, which adds the approved photos after the school's own (up to eight).
- **School page** `skole.html?id=<name|kommune|type>` shows results over time, Trivsel, photo, and address/pupils/website read live from the NSR API.

After refreshing any cache, run `python create_map.py` to rebuild `static/js/school-data.json`.

### National Averages (nasjonale prøver)

The national test scale has no maximum (the national average was set to 50 in 2022, standard deviation 10),
so the school page shows the national average next to each result instead of an "out of" value.
`national_averages.py` reads the "Alle skoler, Hele landet" row from the raw Udir files and writes
`static/js/landssnitt.json` (per level and year; ungdomsskole is 8. trinn). `create_map.py` runs it at the end.

### Mobbing (bullying)

`elevundersokelsen.py` also downloads table 150 "EUG - Mobbing" from Udir's statistics API (NLOD):
the share of pupils who say they were bullied two or three times a month or more, for 7. trinn
(barneskole) and 10. trinn (ungdomsskole), plus the national average. Cached in `cached-data/mobbing.json`;
`create_map.py` adds it to each school as `mobbing`, and the year and national averages to `metadata.mobbing`.
`main.js` writes them into the filter tooltips (also the year of the nasjonale prøver), so they follow the data.

### Daily data refresh (`update_data.py`, `.github/workflows/oppdater-data.yml`)

A GitHub Actions workflow runs `python update_data.py` every night (03:17 UTC) and can be started by hand
with "Run workflow". It checks the sources whose numbers can change during the year:

- **Elevundersøkelsen** (Udir's statistics API): the tables are downloaded again only when Udir's newest
  published update of table 148 or 150 (`PubliseresDatoTid`, once it has passed) is newer than at the last check.
- **GSI**: when Udir's lærertetthet report lists a new school year (new numbers each December), downloaded
  again (`gsi.py --refresh`) every night for 14 days, because Udir can load the numbers in more than one step.
  `data-status.json` keeps the year (`gsiYear`) and the day it was first seen (`gsiSeen`).
- **Nasjonalt skoleregister**: downloaded every night (`nsr.py --refresh`).

When a source has changed, it runs `create_map.py`, `school_details.py` and `site_pages.py`.
Not checked nightly, and refreshed by hand: nasjonale prøver (see «Adding a New School Year»),
skolekretser (`python skolekretser.py`, which fetches Oslo's from PBE) and Oslo's feeder list
(`python ungdomsskole_oslo.py --refresh`). Run `create_map.py`, `school_details.py` and `site_pages.py` after them. The workflow
commits the changed data and pages, and GitHub Pages publishes them. `static/js/data-status.json` holds the day the sources were last checked
(shown in the footer: "Tallene ble sist sjekket mot kildene …") and the day each source last changed. If a
source cannot be reached, the old data stays, the check date is not moved, and the workflow run fails.
Rebuilds are stable: `school-data.json` has no build date, and each school's `updated` date only moves when
its details change, so a night with nothing new only changes `data-status.json`.

Nasjonale prøver are not in Udir's open API. They are published once a year and imported by hand with
`import_exam_result.py`. The same goes for the numbers on `om-fargefordelingen.html`. Facts read from school
websites (links, AKS, læringsbrett) are refreshed by hand with their own scripts, not every night.

### Map with layers and tools (`kart.html`, `static/js/kart.js`)

A full-screen map like the kommunes' own map services, with open data only:

- Layers ("Kartlag"): barneskoler and ungdomsskoler (our data, clustered and coloured as on the main map);
  videregående skoler (Udir, from `videregaende.json`, off at the start, loaded when first switched on or searched);
  skolekretser from `skolekretser.json` (Halden, Stavanger and Fredrikstad from open data; Oslo's barneskolekretser
  from the WFS of Plan- og bygningsetaten, used with permission, and Oslo's ungdomsskolekretser put together from
  them with Oslo kommune's list of which ungdomsskole each barneskole leads to); bydeler in Oslo (OpenStreetMap, ODbL,
  from `bydeler-oslo.json`); kommuner (Kartverket, `wms.adm_enheter2`) and grunnkretser (SSB, `wms.grunnkretser`).
  Each krets lists the postnummer that cover at least 10 % of it (Kartverket's postnummerområder), used for the
  housing search links to Finn.no. Adult education has no layer of its own yet.
- `videregaende.py` writes `videregaende.json` from Udir's dataset «Videregående skoler» in Geonorge's map
  catalogue (NLOD), layer «VideregåendeSkole» in `wfs.grunnskoler_vgs`: the schools in operation with position, owner and website. Udir also
  counts some adult education centres and bible schools there; they are kept as Udir lists them. The markers are
  dark with a book icon, since there are no results to colour them by.
- `bydeler.py` writes `bydeler-oslo.json` from the Overpass API: the 15 bydeler plus Sentrum and Marka, which belong
  to no bydel. Overpass only answers requests with a User-Agent. If Python cannot connect (old SSL), save the answer
  with curl and run `python bydeler.py <file>`. Each bydel gets a point for its name: deep inside it and near a
  school, since the boundaries reach out into the fjord. When OpenFreeMap is not the background map, the layer
  adds the OpenStreetMap credit itself.
- Tools: my position (asked only when pressed), draw, measure distance and area (geodesic, as Leaflet.draw),
  remove the drawings, change the background map (OpenFreeMap or Kartverket's topographic map, CC BY 4.0),
  zoom. A hint at the bottom says what to do, shows the result so far and has Ferdig / Angre siste punkt / Avbryt.
- Search: schools by name (videregående too) and addresses (Kartverket). An address shows its bydel in Oslo and,
  where we have them (Halden, Stavanger, Fredrikstad, Oslo), its skolekretser, drawn on the map, with links to
  housing search on Finn.no for the krets' postnummer; elsewhere a link to the kommune. The map's place is kept in the address (`#lat,lng,zoom`).

The page's CSP also allows images from `cache.kartverket.no` and `wms.geonorge.no`. It is in the menu under
"Finn skole" and in `sitemap.xml`.

### Pages for search engines (`site_pages.py`, `skoler/`, `sitemap.xml`)

The map and `skole.html?id=` are drawn in the browser, so search engines see little of them. `site_pages.py`
writes plain HTML pages from the same data:

- `skoler/<kommune>/<skole>.html`: one page per school (both levels of a 1–10 school on one page), with the
  national tests per subject next to the national average, earlier years, trivsel and mobbing next to the
  whole country, links to the school's website, its kommune and the six nearest schools, schema.org `School`
  and `BreadcrumbList`. `<body data-school-id>` tells `school-page.js` which school it is; in the browser it
  draws the full school page over the static text, as on `skole.html`.
- `skoler/<kommune>/` (`index.html`): the kommune's schools in Norwegian alphabetical order (not a ranking),
  the kommune's average next to the country's, and a link to the map filtered on the kommune.
- `skoler/`: all kommuner. The footer links to it from every page.
- `sitemap.xml`: the pages at the top as they were, then the kommune and school pages. `lastmod` is the
  school's `updated` date, so it only moves when the school's data changes.

`create_map.py` gives every school its page path (`page` in `school-data.json`, from `site_pages.assign_pages`);
the popup, the list and the school page link there, and `skole.html?id=` sets the static page as canonical.
Titles and descriptions say what the page is about without numbers, so a search result never shows a
mobbing share without its context. A file is written only when it changes, and pages of schools no longer in
the data are removed. The pages copy `skole.html`'s head, so a new `?v=` on a script or style there rewrites
all of them once.

Paths work at any depth: `i18n.js` finds the site's root from its own address. `I18N.url('static/…')` gives a
file from the root and `I18N.href('page.html')` a link from the root (with `?lang=` in English and Ukrainian);
links already in the page keep being read from the page's own address.

The home page has schema.org `Organization` and `WebSite`. Every page has Open Graph and X/Twitter tags with
one shared image (`static/img/og-skolekartet.png`, 1200×630). "Lagrede skoler" (`?lagrede=1`) gets
`noindex`, since it is the visitor's own list. Not done yet (see IDEAS.md): address and number of pupils on
the static page, English and Ukrainian addresses with `hreflang`, Google Search Console and Bing Webmaster Tools.

### School Page Details (photos, links, AKS)

The map loads one file, `static/js/school-data.json`, with what every marker and card needs.
Details that only the school page shows live in one small file per school,
`static/data/skoler/<orgnr>.json`, so the map stays light. No server database is needed:
the data only changes when the build scripts run.

- `photos.py --galleries`: up to 8 openly licensed photos per school from its own Wikimedia Commons category (Wikidata P373). Generic categories such as "Schools in Drammen" are skipped.
- `school_links.py --refresh`: the school's website from NSR, plus Facebook and Instagram links that the school's own front page shows. Links on several schools' sites or naming only the kommune are dropped. For Oslo barneskoler it also stores the links in the school site's Aktivitetsskolen (AKS) menu. Only link titles and addresses are stored, never page text. `--clean` re-applies the filters without downloading. `--more` takes a second look for schools without Facebook or Instagram: Wikidata (P2013, P2003) and up to two more pages of the school's own site, such as Kontakt. The school page always shows both icons and greys out the one with no official page. `--check` tries every school website (also with/without www and with http) and writes the full list to `cached-data/school-websites.csv` (registered address, address we link to, status, reason). A front page that only says the school has moved ("Vi har nye hjemmesider her: …", a meta refresh) is followed to the new address; parked domains and closed sites count as not working. A school whose site does not work, or that has none in NSR, is looked up in its kommune's sitemap by the school's name, and the page is kept only when its title names the school (news, projects, barnehage, booking and job pages are skipped). An Oslo school still without a working site gets the address from Oslo kommune's own list of its schools (`source-data/oslo-skoler-nettsider.tsv`, copied from oslo.kommune.no «Skoler i Oslo»; `--oslo-list` applies only that), if the site answers. A refused connection or timeout keeps the last result, since hosts with many school sites turn away bursts of requests. `--check --failed` rechecks only the sites that did not work or were not reached. A site that does not work is shown as text, not as a link. `--wikipedia` stores the school's Wikipedia article from Wikidata (bokmål, else nynorsk, else English); `school_details.py` keeps it only when the title shares a word with the school's name.
- `school_details.py`: writes the per-school files from those caches.

Google Maps photos are not used: they are not openly licensed and Google's terms do not allow storing them or showing them outside Google's map.

### English and Ukrainian versions (`static/js/i18n.js`, `static/js/i18n-uk.js`)

All pages are available in English with `?lang=en` and in Ukrainian with `?lang=uk`; the header links to
the two other languages, and the choice is remembered in the browser. The Norwegian text is the key:
`t('Vis filter')` returns the English or Ukrainian text when that language is chosen. Fixed texts in the
HTML and in content added later are translated automatically when the whole text matches a key, so only
texts with values call `t()`. New Norwegian texts need an entry in the `EN` dictionary in `i18n.js` and in
`I18N_UK` in `i18n-uk.js` (loaded only for Ukrainian, so the other languages do not download it).
`python check_i18n.py` lists keys that are missing in one language or whose placeholders differ.

The English and Ukrainian texts have not yet been checked by a person. A notice under the header says, in the
language itself, that the Norwegian version applies if anything differs. Texts from other sources (AKS link titles from school websites, values from the school register)
stay in Norwegian.

### School page = this school only; general pages and the menu

The school page shows only what is about that school. General information is on its own pages:
`ny-i-norge.html` (language support, interpreter, information in other languages), `skolefritid.html`
(SFO everywhere, AKS in Oslo: free places, opening hours, application and price) and `skolehverdag.html`
(school meals in Oslo, allergies, Geitmyra skolehage, leisure activities, the Osloskolen web filter).
On the school page, Oslo schools keep the AKS links from the school's website and the school's own groups
for newcomers, each with a link to the general page; outside Oslo the SFO and Ny i Norge sections are left
out. All pages share a "Meny" in the header (Designsystemet Dropdown, `static/js/layout.js`) grouped as
Finn skole / For foreldre / Om tjenesten; the footer lists the same pages. No site search yet: there are
few pages, so the menu is enough.

### Schools with 1.–10. trinn

A school with both levels is in the data twice (barneskole with the national tests on 5. trinn,
ungdomsskole with 8.–9. trinn). On the map page it is one school (`createSchoolMarkers` in main.js groups
records with the same name and kommune): one marker with the backpack and the hat side by side, each in the
colour of its level's result; one card in the list; one popup with a block per level. Filters and sorting
use the levels the type filter shows; with both shown, the mean of the two (both scales have 50 as the
national average), and the card shows each level's snitt under the mean. Each level keeps its school page;
the page says "Barne- og ungdomsskole (1.–10. trinn)" and has a switch between the two levels' results,
and has no "Videre" for the same school. Missing numbers are shown as "–".

### Security (`Content-Security-Policy`, integrity hashes)

GitHub Pages cannot send security headers, so every page has a `Content-Security-Policy` meta tag: scripts
only from the site, cdn.jsdelivr.net and cdnjs.cloudflare.com; data only from the services the pages use
(OpenFreeMap, Geonorge, NSR, Entur, Formspree) and the two CDNs (browser tools load the scripts' source maps
from there); images also from Wikimedia. The home page also allows Google Analytics (scripts from
www.googletagmanager.com, data and images to `*.google-analytics.com`, `*.analytics.google.com` and
`*.googletagmanager.com`). There are no inline scripts or
`on…=` attributes (JSON-LD blocks are data, not scripts). Every CDN file has an exact version and an
`integrity` hash (`theme.js` sets the hash of the theme it swaps in). When a CDN version changes, compute the
new hash, for example `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`, and update the tags.

Data from outside (school websites, Wikimedia, Wikidata, registers) is put into the page with `escapeHtml`
(also quotes) and links with `safeUrl` (only http, https, mailto and tel). `site_pages.py` keeps only plain
web addresses and writes `<` in JSON-LD as `\u003c`. The feedback form has a hidden `_gotcha` field for bots.

### Loading and error states

While the data loads, the map page shows card-sized placeholders in the list and the school page a placeholder
in the banner's shape (`.skeleton` in `styles.css`), so nothing jumps when the data arrives. The school page is
drawn once, after the school's detail file and the register entry (at most 6 seconds) have arrived. If the
data cannot be loaded, a message with "Prøv igjen" shows; on the pages under `skoler/` the static text about
the school comes back under it. `theme.js` sets `class="js"` on `<html>`, which hides that static text while
scripts run.

### Privacy: Google Analytics and cookies

Google Analytics (G-HHMNN59GDS) is on the home page (`index.html`) again: it was removed in November 2026
and restored on 16 November 2026, on the page where it was before. `index.html` loads gtag.js from
www.googletagmanager.com and the setup from `static/js/analytics.js` (no inline script, see Security).
GA sets the `_ga` and `_ga_HHMNN59GDS` cookies (2 years) and sends the visit, with the IP address, to
Google. There is no consent banner. The other pages have no analytics. Apart from GA the site sets no
cookies; language, theme, saved schools (localStorage) and the searched address for the walking time
(sessionStorage, this tab only) stay in the browser. personvern.html describes GA and its cookies; keep it
true when this changes.

### Themes (`static/js/theme.js`)

The site is always light (`data-color-scheme="light"` on `<html>`), and the maps use OpenFreeMap's `liberty`
style (`THEME.mapStyle()`). There is no dark mode; a dark choice saved while there was one is cleared.

The theme is chosen under "Tema" at the bottom of the "Meny" dropdown, so it does not take room in the header:
Grønn (the Designsystemet theme, the default; also in each page's `<link id="dsTheme">`) and Blå
(Altinn's brand theme). The menu names them by colour, not by the agencies, so the site does not look as if it
belongs to them. The site uses the theme's `brand1` colour (`data-color="brand1"` on `<html>`,
`--ds-color-brand1-*` in `styles.css`). The brand themes set IBM Plex Mono as font; `styles.css` keeps Inter.
The choice is kept in localStorage (`skolekartet.tema`). Score colours
(red/orange/green) do not change.

### Ny i Norge (newly arrived families)

The school page has a "Ny i Norge" section for public schools: the right to særskilt språkopplæring,
the right to an interpreter, and official information in Norwegian, English, Ukrainian and Russian
(Ny i Norge / IMDi and Udir). For Oslo schools, `velkomst.py` reads which schools have a mottaksgruppe or
alfabetiseringsgruppe, and how many places in total, from Oslo kommune's page "Tilbud til minoritetsspråklige
elever". Only school names, group type, level and number of places are stored (`cached-data/velkomst.json`);
`school_details.py` adds them to each school's detail file. Refresh with `python velkomst.py --refresh`.

The school page shows the share of pupils with forsterket opplæring i norsk from GSI (see `gsi.py` above).

### Next school after year 7 (Oslo)

In Oslo the barneskole decides the ungdomsskole. `ungdomsskole_oslo.py` reads Oslo kommune's list
"Skolekrets ungdomsskole" (one line per barneskole, only school names and links to boundary maps) and
`school_details.py` adds `nextSchool` to each barneskole and `fromSchools` to each ungdomsskole.
Refresh with `python ungdomsskole_oslo.py --refresh`.

### Walking time (gangtid)

With an address, list cards show "ca. N min å gå". On the school page walking time and map are one block
("Kart og gangtid"): the card on the map shows only the minutes and where from; the address search,
distances, the skyss note, "Slik regner vi" and the OpenStreetMap route link sit under the map. The time comes from
a real walking route along roads and paths: Entur's open Journey Planner API (`walkRoute` in
`static/js/shared.js`, header `ET-Client-Name: skolekartet-web`, map data from OpenStreetMap), at
4.5 km/h. Only the two coordinates are sent, never the address text. If Entur does not answer, and in the
list cards, the estimate is used instead, computed in the browser from open data only:
straight-line distance between the Kartverket address point and the school's open position, times 1.3
for the way along roads, at 4.5 km/h (`walkEstimate` in `static/js/shared.js`). Above 180 minutes it says
"For langt å gå". When the estimated road distance passes 2 or 4 km, the block shows the right to free
school transport (opplæringslova § 4-1: year 1 over 2 km, years 2–10 over 4 km). The address is kept only
in `sessionStorage` (this browser tab), never in the URL or on a server.

### Comparisons and charts on the school page

Inspired by the comparisons on skoleplass.no (ideas only, own text and design), built as inline SVG
without libraries, colours from Designsystemet tokens, each chart followed by a table with the same data:
- Trivsel and Mobbing cards show the kommune and the whole country for the same year and trinn, plus
  "N svar" when fewer than 30 pupils answered (answers from table 148; table 150 counts bullied pupils).
- National tests: a dot per subject for the school, a solid line for the country (`landssnitt.json`) and
  a dashed line for the kommune (`kommunesnitt.json`, rows "Alle skoler" in the kommune, written by
  `national_averages.py`).
- `python elevundersokelsen.py --indicators` downloads all indicators of table 148 (Trivsel, Støtte fra
  lærerne, Mestring, Motivasjon, Vurdering for læring, Læringskultur, Elevdemokrati og medvirkning) and
  Mobbing (table 150) for the three newest years, for schools, kommuner and the country. The school page
  shows them as indicator × year with a sparkline; values hidden by Udir show as "*".
- "Andre skoler i nærheten": the six nearest schools of the same level within 3 km, straight-line distance.

### Activities, facilities and food (icon blocks on the school page)

Two blocks of tiles ("Aktiviteter og anlegg", "Mat"). A tile is shown only when a source names that
school; nothing is read from page text or PDFs.
- `anlegg.py`: swimming pool, football pitch and sports hall near each school from OpenStreetMap (ODbL),
  read locally from Geofabrik's Norway extract with pyosmium (`pip install osmium`; the 1.4 GB file goes to
  `source-data/osm/`, ignored by git). Anleggsregisteret's open download is no longer updated, and the
  public Overpass servers ask bulk users to use an extract. Pitch and hall count within 150 m, the nearest
  named pool within 2 km. `python anlegg.py --refresh [--download]`.
- `fritid.py` («Fritid i nærheten», a third fold under «Mer om skolen»):
  - `python fritid.py --osm` reads the same OpenStreetMap extract for playgrounds (within 400 m, how many), the
    nearest named library (3 km), park (1 km) and youth club (3 km), and skateparks (2 km) and ice rinks (3 km).
    Cached in `cached-data/fritid-osm.json`.
  - `python fritid.py --lag` takes the clubs in Frivillighetsregisteret with the categories Idrett, Kunst og
    kultur and Barne- og ungdomsorganisasjoner, their postnummer from Enhetsregisteret (both Brønnøysund, NLOD,
    open API), and the school's postnummer from its NSR page; a club registered in the school's postnummer is
    listed by name with a link to its website or its Enhetsregisteret page. A club's address is often a board
    member's, so the address is never shown and the page says so. Cached in `cached-data/fritid-lag.json` and
    `cached-data/skole-postnummer.json` (about 20 minutes, 0.2 s between requests).
- AKS tiles (Oslo) come from the AKS menu links in `cached-data/school-links.json` (titles with
  "lekse", "kurs"/"aktivitetstilbud", "ferie", "mat"/"meny", "skolemelk").
- `python school_site.py --refresh` does the same for every school in Norway with a working website: from the front page and, where the menu has them, the SFO, SFO food and skolemat pages (at most five a school) it keeps only link titles and addresses (SFO/AKS, leksehjelp, kurs, ferie, skolemat, læringsbrett) and a few food facts (days a week, warm food). robots.txt is respected, with at least 2 seconds between requests to a website and a generic User-Agent. Pages are cached in `cached-data/site-pages/` (ignored by git), the result in `cached-data/school-site.json`; `--extract` reads the cached pages again without the network. `school_details.py` adds it as `site` to each school's detail file.
- `python aks_mat.py --refresh` reads all AKS pages of Oslo schools (start page and menu pages) and keeps
  only facts read with strict rules: days per week, which days, warm food (and how often), days with an
  extra matpakke. Holidays, breakfast, fruit only, the club and pages for one base or trinn are handled
  as described in the script; a fact two pages disagree on is left out. The refresh lists every school
  whose facts changed, so wording changes on the pages can be checked by hand, and
  `python aks_mat.py --test` checks the rules on example sentences. The Mat block shows the facts as
  tiles linking to the page; without facts, "Se menyen".
- `python school_links.py --devices` stores front-page links about læringsbrett/iPad/Chromebook
  (title and address only) in `cached-data/school-devices.json`.
- General Oslo facts (Geitmyra skolehage, the Osloskolen web filter, food at AKS, free school meals
  ended in 2024) are written in our own words with links, checked on oslo.kommune.no 2 November 2026.
`school_details.py` adds `anlegg` and `devices` to the per-school files.

### Nearest schools for an address without skolekrets data

Where we have no skolekrets data, the address search shows the nearest public
barneskole and ungdomsskole in the same cards as the krets pilot (bookmark, "Del", "Vis på kartet"), titled
"Nærmeste offentlige skoler", with a note that the kommune decides the krets. These cards never claim that the address belongs to the school.

### One search field

The front page has one search field for everything. Schools (by name; a school with both levels is one hit)
and kommuner come from our own data as soon as two letters are typed; a postnummer and addresses come from
Kartverket a moment later. With a digit in the query, the postnummer and addresses are listed first. A school
opens on the map, a kommune becomes the kommune filter, and a postnummer or an address sorts the list from there.

### Search by postnummer

Four digits in the search field offer the postnummer first ("0682 Oslo · Postnummer"), found by one of its
addresses in Kartverket's address API. Choosing it loads the postnummer's outline from Kartverket's
`wfs.postnummeromrader` (Postnummerområder, from Posten, CC BY 4.0, credited on the map), draws it, and sorts
the list from its middle: schools inside say "I postnummer 0682", others "… fra midten av 0682", without a
walking time. A postnummer spans several kretser, so the krets note is not shown, and the school page gets no
walking time from it. The page's CSP allows `wfs.geonorge.no` for this.

### Feedback question on every page

`static/js/page-feedback.js` (loaded by `layout.js`, not on tilbakemelding.html) asks "Fant du det du
lette etter?" and sends Ja/Nei, then optional text, to the same Formspree form as tilbakemelding.html.
The page is sent without the hash. Formspree's free plan allows 50 submissions a month.

### Skolekrets Pilot (Halden, Stavanger, Fredrikstad, Oslo)

Oslo's barneskolekretser come from Plan- og bygningsetaten's WFS (`od2.pbe.oslo.kommune.no`, layer
`Skolekretser_f`), used with permission from the kommune and credited «Plan- og bygningsetaten, Oslo kommune».
`skolekretser.py` fetches them (an optional key is read from `PBE_WFS_KEY`, never written in the repo) and saves
`source-data/oslo-skolekretser.geojson` as a fallback. Oslo has no ungdomsskolekretser of its own: the
barneskole decides the ungdomsskole, so the script joins the barneskolekretser that lead to each ungdomsskole,
using `cached-data/ungdomsskole-oslo.json`; the seven barneskoler that split by address are in both and marked
`split`, with Oslo kommune's boundary map. Each krets gets the postnummer that cover at least 10 % of it
(Kartverket's postnummerområder), used for the links to housing search on Finn.no. Run `ungdomsskole_oslo.py`
and `create_map.py` before `skolekretser.py`.

There is no open national dataset of school districts; Matrikkelen has them, but only under agreement with Kartverket.
`skolekretser.py` builds `static/js/skolekretser.json` from the kommuner that publish districts as open data, and Oslo (with permission):
Halden barneskolekretser (SOSI on Geonorge, 2025) and Stavanger barne- and ungdomsskolekretser (GeoJSON, NLOD 2.0, undated). Fredrikstad's «Inntakssoner» for barne- and ungdomsskoler (Geonorge, open data, 2018) were added in
November 2026; a search of Geonorge and data.norge.no found no open districts for Bergen, Trondheim,
Nordre Follo or Hamar. The kretser of 49 more kommuner (Bergen, Trondheim, Tromsø, Bærum, Asker, Bodø and
others) were collected once from each kommune's own map; they are kept with their sources in
`source-data/kommune-skolekretser.json`, and `skolekretser.py` adds them as they are. `school_details.py` adds each matched school's krets (`skolekrets`), and the school
page draws it on its map with the source.

### Contact, saved schools
- `python school_links.py --contacts` stores email and phone from Enhetsregisteret (Brreg, NLOD) in
  `cached-data/school-contacts.json`: only shared mailboxes (postmottak@, post.skolen@ …) and landlines; an
  address that looks like a person's name and mobile numbers are left out. The school banner shows address,
  email and phone with buttons for Google Maps, email and call.
- "Lagre til senere": the bookmark on the school cards and in the school banner saves the school's key in
  localStorage (`skolekartet.lagrede`), only in this browser. "Lagrede skoler" in the header (all pages, with
  a count) opens them in the list and on the map (`?lagrede=1`); "Vis alle skoler" above the list goes back.
  On phones the header keeps logo, saved schools, Meny and language; the info pages are in the footer.

### Filters on phones and the active-filter chips

The filters are a Designsystemet Dialog (full width on phones) with "Vis N skoler", which counts as you choose.
The filters that are on show as removable chips under the search ("Oslo ✕", "Offentlig ✕", the chosen score
colours; Trivsel and Mobbing keep their word); a chip's ✕ sets that group back, and with two or more filters
on, "Fjern alle" after the chips removes them all. Besides the national tests, school type, owner, kommune and
profile, the panel filters on Trivsel, Mobbing, Lærertetthet and Forsterket opplæring i norsk (both from GSI);
those four chips keep their word. The national tests are only in the panel (first, on a
light green background, with a link to "Om fargefordelingen"); there is no separate button for them. The open panel is a step in the browser's history (`history.pushState`), so the
phone's back button closes it; closing it any other way takes that step back. On phones the list head (title,
sort) sticks to the top while the list scrolls, and shows a filter button with the number of filters on once
the search row (and its chips) is out of view. Below 1280 px "Om fargefordelingen" is in the header as its four
colour dots.

### Missing Data Handling

UDIR marks unavailable scores as `*` (typically for very small schools where publishing results would compromise student privacy).

| Case | How it is handled |
|---|---|
| All three scores missing (`*;*;*`) | School shown as **grey marker**; excluded from cluster colour calculations |
| Some scores missing (`53;*;47`) | Average calculated from **valid scores only**; popup shows `*` for missing subjects with a note like "basert på 2 fag" |
| All scores present | Standard coloured marker |

This ensures schools are never penalised for missing data and that grey markers do not distort the statistics of surrounding clusters.

### Map Data

All school data is compiled once into `static/js/school-data.json` by the Python pipeline. The JSON contains every school with its coordinates, scores per year, and school type. The browser loads this file once and renders everything client-side using **Leaflet**.

---

## 3. Technical Details (for developers)

### Running locally

```
python3 dev_server.py
```

Opens the site on http://localhost:8000. Unlike `python3 -m http.server`, it tells the browser not to cache
(`Cache-Control: no-store`), so a reload always shows the latest version.

### Prerequisites

- Python 3.8+ (the nightly workflow uses 3.12)
- `pip install -r requirements.txt`

### Project Structure

```
oslo-skoler/
├── nasjonale_prover.py     # Downloads nasjonale prøver from Udir as CSV (run each year)
├── import_exam_result.py   # ⭐ Annual import of nasjonale prøver (run each year)
├── create_map.py           # Builds static/js/school-data.json
├── school_details.py       # One detail file per school: static/data/skoler/<orgnr>.json
├── site_pages.py           # Static school and kommune pages under skoler/ and sitemap.xml
├── update_data.py          # Nightly refresh (Elevundersøkelsen, NSR), run by .github/workflows/
├── gsi.py, elevundersokelsen.py, nsr.py, school_locations.py, skolekretser.py,
│   ungdomsskole_oslo.py, … # One script per source, each caching to cached-data/
├── check_i18n.py           # Checks that every English text has a Ukrainian one
├── dev_server.py           # Local server without caching
│
├── source-data/            # Raw Udir exports and other delivered files
├── processed-data/         # Geocoded CSVs (generated)
├── cached-data/            # Downloaded source data (commit these)
├── static/
│   ├── js/                 # finder.js, main.js (front page), kart.js, school-page.js, shared.js,
│   │                       # layout.js, i18n.js, i18n-uk.js, and the generated JSON data
│   ├── data/skoler/        # Generated per-school detail files
│   └── css/styles.css
├── skoler/                 # Generated static pages for search engines
├── index.html, kart.html, skole.html and the info pages
├── CNAME                   # Custom domain: skolekartet.no
├── robots.txt
└── sitemap.xml
```

### First-time Setup

```bash
git clone https://github.com/ODushyn/oslo-skoler.git
cd oslo-skoler
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
```

Run `python3 dev_server.py` and open http://localhost:8000. Opening `index.html` as a file does not work, because the browser does not fetch JSON from `file://`.

### Adding a New School Year

Udir publishes the results of the autumn tests in November (2026-27: 12 November 2026).

**1. Get the two CSV files**

`nasjonale_prover.py` downloads them from Udir's statistics portal (open API, NLOD) in the format of the
statistikkbank export and saves them to `source-data/`:

```bash
python nasjonale_prover.py --years     # which school years Udir has published
python nasjonale_prover.py 2026-27     # writes the two files and prints the import command
```

Exporting by hand from Udir's statistikkbank still works (Nasjonale prøver → 5. trinn and → ungdomstrinn →
export as CSV → save to `source-data/`). File names follow the pattern:
`YYYY-YY_YYYYMMDD-HHMM_Nasjonale_proever_5._trinn.csv`

Then refresh the school positions, so new schools get one: `python school_locations.py --refresh`

**2. Run the update script**

```bash
python import_exam_result.py 2026-27 \
    "source-data/2026-27_20270215-1000_Nasjonale_proever_5._trinn.csv" \
    "source-data/2026-27_20270215-1001_Nasjonale_proever_ungdomstrinn.csv"
```

This single command:
1. Validates both source files exist
2. Adds each school's position by organisation number (`cached-data/school-locations.json`)
3. Writes two files to `processed-data/`
4. Updates `CURRENT_YEAR` in `create_map.py`
5. Regenerates `static/js/school-data.json`

Then run `python school_details.py` and `python site_pages.py`, so the detail files and static pages get the new year.

**3. Verify and commit**

```bash
# Run python3 dev_server.py and check the map at http://localhost:8000
git add processed-data/ static/js/school-data.json static/js/landssnitt.json static/js/kommunesnitt.json \
    static/data skoler sitemap.xml create_map.py cached-data/
git commit -m "Add 2026-27 school year data"
git push
```

GitHub Pages deploys automatically on push — the live site updates within ~1 minute.

### Manual Step-by-Step (alternative to the update script)

```bash
# 1. Geocode each source file separately
python create_csv_with_coordinates.py \
    "source-data/2026-27_XXXXXXXX-XXXX_Nasjonale_proever_5._trinn.csv"

python create_csv_with_coordinates.py \
    "source-data/2026-27_XXXXXXXX-XXXX_Nasjonale_proever_ungdomstrinn.csv"

# 2. Update CURRENT_YEAR in create_map.py (one line near the top)
#    CURRENT_YEAR = '2026-27'

# 3. Regenerate the map data
python create_map.py
```

### Utilities

**Find coordinates for a single address:**

```bash
python -m utils.find_school_coordinates "Majorstuen skole, Oslo, Norway"
# Output → Coordinates: 59.9260;10.7205
```
