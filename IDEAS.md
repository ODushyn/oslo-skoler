# Ideas for later

Things we have looked at but not done yet. Newest first.

## Better data: what to fix first, and where to find more (checked 13 December 2026)

Share of the 3 198 map entries (2 550 schools; a school with barne- and ungdomstrinn has two) with a value:
nasjonale prøver 70 %, Trivsel 79 %, Mobbing 49 % (Udir hides small groups, nothing to fix), GSI 99 %,
photo 23 %. In order:

1. **Photo review** (see «Photos, in order» below): 452 of the 536 candidates are still not reviewed.
2. **School names.** 19 names start with «<X> kommune - » (Harstad, Volda …), so the page address does too
   (`skoler/volda/volda-kommune-oyra-skule`), and 315 have «avd», «Stiftelsen», «AS» or «STI». Show a short
   name and keep the full one for search. Old addresses already redirect (`site_pages.py`), so the slugs can change.
3. **Schools without a position.** 10 schools with 2026-27 results are not on the map (no position in
   Geonorge, NSR, Kartverket or Nominatim), for example Aursmoen skole (Aurskog-Høland), Myking friskule
   (Alver), Stiftelsen Davinci montessoriskole (Bergen). The list is printed by `create_csv_with_coordinates.py`.
   A position from Kartverket's address register, checked by a person, fixes them.
4. **Spesialundervisning** (elever med individuelt tilrettelagt opplæring, ITO): `GSI_GSK/30/2`, per school,
   2021-22 to 2025-26, questions 3810 «Elever med ITO» and 3834 «Elever ved skolen». Same pattern as
   forsterket norsk in `gsi.py`; store the share in percent. Not in the table below.
5. **Grunnskolepoeng and fravær** for 10. trinn: see the table below.
6. **The other GSI reports** (table below): every `GSI_GSK` report says «Sist oppdatert: 17.12.2026», so
   2026-27 comes then. The nightly check only refreshes the reports `gsi.py` already reads.
7. **Skolekretser for more kommuner.** Today 54 of about 357 kommuner (`static/js/skolekretser.json`).
   Geonorge's catalogue and data.norge.no only list Halden, Fredrikstad and Stavanger, which are used
   already. Other kommuner need their own WMS/WFS and permission, as with PBE in Oslo; start with the largest
   (Bergen, Trondheim, Bærum, Kristiansand). Not checked: their map portals were not opened.
8. **Address on the static school pages.** NSR's list (`v4/enheter`) has no address, only names, numbers,
   types and `DatoEndret`; the address is on each school's own NSR page. With `DatoEndret` the nightly refresh
   can download only the pages of schools that changed.

Not per school: economy (`OekonomiG`, per kommune, only 2004–2005) and overganger (`OvergangerG`, per kommune).

## More photos and more facts per school (checked 13 December 2026)

Today 643 of the 2 550 schools on the map have a photo (25 %), and 334 have a gallery of two or more. All
photos come from Wikimedia Commons through Wikidata (`photos.py`) or the hand-approved Commons search
(`photo_search.py`). NSR's fields are all used already.

### Photos, in order

1. **Approve the photos already found.** `cached-data/photo-candidates.json` has 536 candidate photos for
   260 schools; 84 are reviewed (all rejected, 13 December 2026), 452 are left. Open `review/bilder.html`
   (`python photo_search.py --review`), approve or reject, run `school_details.py`. No new code.
2. **Wikidata items with a photo but no organisation number.** Of 479 items of the class «skole» (Q3914) in
   Norway, 102 have a photo (P18) and no orgnr (P2333), so `photos.py` cannot find them. 16 of them have
   exactly the name of a school on the map that has no photo (Bispehaugen, Flatåsen, Singsaker, Breidablikk
   in Trondheim; Halsen, Hegra, Skatval in Stjørdal; Tverlandet in Bodø …). The class «barneskole» (Q9842)
   could not be counted (the query service answered 429). Two ways:
   - add the orgnr on Wikidata (an edit on an outside site, by a person, after checking it is the same
     school); `photos.py --refresh` then finds the photo, and everyone else gets the link too;
   - or match by name, kommune and position in `photos.py` and send the matches to the review page.
3. **Commons files near the school's position** (`list=geosearch`, 150 m). Few and noisy: in a sample of 18
   schools without a photo, 4 had files nearby, and only 2 showed the school (Birralee International School
   Trondheim, Frydenlund skole in Narvik); the rest were the northern lights or a stadium. Only as candidates
   for the review page, never shown directly.
4. **Not checked yet:**
   - OpenStreetMap `image` / `wikimedia_commons` tags on `amenity=school`: the Overpass servers were at
     capacity, and reading the local Geofabrik extract needs `osmium` (in requirements.txt, not installed in
     `.venv`).
   - DigitaltMuseum (older photos from museums, licences vary per photo): the site is blocked by the
     organisation's browser policy, and the API now needs a key.
   - Mapillary (street photos, CC BY-SA) and Flickr (CC photos) need an API key; street photos often do not
     show the school building.
5. **Not usable:** photos from school and kommune websites are not openly licensed. Only with written
   permission from the owner (as with PBE's school districts), with the photographer credited.
6. **New photos:** a short text on the school page and in «Tilbakemelding» asking people to upload their own
   photo of the school to Wikimedia Commons (their own licence choice), which the site then finds.

### More facts from Udir (open statistics portal, NLOD, school level)

All in `statistikkportalen.udir.no/api/rapportering/rest/v1/Statistikk/GSK/`, the same API as
`nasjonale_prover.py` and `gsi.py`, with values for each school (checked with Abildsø skole):

| What | Report | Newest year | Schools with a value | Abildsø | Landet |
|---|---|---|---|---|---|
| Grunnskolepoeng (10. trinn) | `ResultatG/1/1` | 2025-26 | 933 | 45,2 | 42,4 |
| Fravær, 10. trinn (days, average and median) | `FravaerG/1/1` | 2025-26 | 927 | 7,6 days | 13,5 days |
| Skolebidrag (with uncertainty) | `SkolebidragG/2/1`, 8.–10. trinn; also 1.–4. and 5.–7. | 2024+2025 | 759 | +1,8 (0,1–3,5) | 0 |
| Standpunkt and exam per subject | `ResultatFagG/1/2` | 2025-26 | 2 631 units | | |
| Teachers without approved education, teachers' competence in norsk/matte/engelsk | `GSI_GSK/23/1`, `24/1` | 2025-26 (2026-27 on 17 Dec) | | | |
| Foreign languages taught | `GSI_GSK/51/1` | 2025-26 | | | |
| SFO: children, full-time places, staff | `GSI_GSK/61/1`, `62/1` | 2025-26 | | | |
| Spesialundervisning (elever med ITO, elever ved skolen) | `GSI_GSK/30/2` | 2025-26 (2026-27 on 17 Dec) | | | |

- Overganger (to videregående) is only published per kommune, not per school.
- Skolebidrag needs a careful text: it is an estimate with wide uncertainty, it is not a ranking, and
  Udir says to read it together with the school's own results. Show the uncertainty, never a list sorted by it.
- Grunnskolepoeng and fravær fit the ungdomsskole card and page next to nasjonale prøver, with the
  national figure beside them, like Trivsel and Mobbing today.

## Search engines: what is left after the static pages

The school and kommune pages under `skoler/` are built by `site_pages.py` (see README). Still to do:

- Address on the static school page (the number of pupils can now come from `cached-data/gsi.json`). It comes from NSR's page for each school
  (`data-nsr.udir.no/v4/enhet/<orgnr>`), which only the browser reads today; the nightly refresh would have
  to download about 2 600 pages, or only the ones that changed.
- English and Ukrainian addresses that search engines can read, with `hreflang`. Today the languages are
  `?lang=` on the same page and are translated in the browser.
- Google Search Console and Bing Webmaster Tools: the site owner verifies the domain with a DNS record (no
  tracking on the site) and sends `sitemap.xml`.
- Texts for parents on the kommune pages (school start, SFO/AKS, how to change school). They need a person to
  check them before they are published.

## Colour threshold per level from the national average

Today one fixed threshold, 49.26 (the schools' mean in 2026-27; 49.31 before) (`determine_marker_color` in `create_map.py`, `score-colors.js` and the text
on `om-fargefordelingen.html`), splits orange from light green for all schools. Udir's national average for
2025-26 is 49.3 for year 5 and 49.7 for year 8 (`static/js/landssnitt.json`, the "Alle skoler, Hele landet"
row).

- Idea: take the threshold per level and year from `landssnitt.json` instead of the fixed 49.26.
- Effect with the 2025-26 data: 76 lower secondary schools with an average between 49.31 and 49.7 would turn
  from light green to orange; no primary school changes.
- Update `om-fargefordelingen.html` (the ranges and the explanation) at the same time.
