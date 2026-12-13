# Ideas for later

Things we have looked at but not done yet. Newest first.

## More photos and more facts per school (checked 13 December 2026)

Today 643 of the 2 550 schools on the map have a photo (25 %), and 334 have a gallery of two or more. All
photos come from Wikimedia Commons through Wikidata (`photos.py`) or the hand-approved Commons search
(`photo_search.py`). NSR's fields are all used already.

### Photos, in order

1. **Approve the photos already found.** `cached-data/photo-candidates.json` has 536 candidate photos for
   260 schools that nobody has reviewed yet (`photo-review.json` is empty). Open `review/bilder.html`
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
