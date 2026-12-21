# Tests

Python 3.12 (standard library only) and Node 20 or newer. Run from the repository root. Only the browser
tests need packages (Playwright, below).

```sh
python3 -m unittest discover -s tests -v   # Python unit tests (skolekretser, gsi, elevundersokelsen, update_data)
node --test tests/js/*.test.mjs            # JavaScript unit tests (static/js/shared.js)
python3 tests/check_data.py                # sanity checks on the built data, also runs check_i18n.py
```

- `test_*.py` test pure helpers with small inline fixtures; nothing is downloaded.
- `js/shared.test.mjs` loads `static/js/shared.js` in a `vm` context with stubs for `t()` and `I18N`.
  Name the files (the glob): newer Node versions read a directory argument as a file name.
- `check_data.py` reads `static/js/school-data.json`, `static/js/skolekretser.json`, `sitemap.xml`,
  `static/data/skoler/*.json` and `source-data/*.geojson`. It prints every problem and exits 1 when
  there is one. It also fails on test kretser left in the data.

## Browser tests (Playwright)

How the pages move between steps: «Tilbake» and «Frem» on the front page (start, list, saved schools), the
panels «Meny», «Visning» and the filters, links from «Meny», and links to a part of a school page. They follow
US-24 and TC-30–TC-37 in `manual/README.md`.

```sh
npm ci                                    # once: Playwright (package.json)
npx playwright install chromium webkit    # once: the browsers
npm run test:e2e                          # all, on iPhone 13 (WebKit), Pixel 7 (Chromium) and a computer
npx playwright test --project=iphone      # one device
npx playwright test -g "TC-31"            # one test
```

- `playwright.config.mjs` starts `dev_server.py` on port 8020 (or uses one already running there).
- `e2e/helpers.mjs`: the address search (Kartverket) answers with one fixed address, map tiles are not
  fetched, and the analytics question is answered «no» beforehand. The tests need the CDN scripts.
- Three steps are `fixme` on the iPhone: when Back loads the front page again, Playwright's WebKit gives
  `history.state` as null (Chromium keeps it), so the page cannot tell which step it was. Real Safari usually
  keeps the page in its back-forward cache; check these on an iPhone (round 6 in `manual/README.md`).
- On a failure: `npx playwright show-trace test-results/<test>/trace.zip` shows each step.

CI (`.github/workflows/ci.yml`) runs all three on every push and pull request, and the browser tests in their own job. The nightly refresh
(`oppdater-data.yml`) runs `check_data.py` after rebuilding and does not commit when it fails.
