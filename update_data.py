"""
Daily data refresh. Run by .github/workflows/oppdater-data.yml every night, or by hand:
    python update_data.py            # check the sources, rebuild only when something changed
    python update_data.py --rebuild  # rebuild the site data even when nothing changed

Checks the open sources whose numbers can change during the school year:
- Udir's statistics API (Elevundersøkelsen: trivsel, mobbing and the other indicators, NLOD).
  Udir lists when each table was last updated ("OppdatertDatoTid") and when that update is
  published ("PubliseresDatoTid"); the tables are downloaded again only when the newest published
  update is newer than at the last check, so Udir is not asked for the full tables every day.
  Udir often loads a new school year days before it publishes it (in December 2026: updated on
  2 December, published on 10 December), so an update counts only from its publication date.
- Nasjonalt skoleregister (NSR, NLOD): downloaded every day. It is small and changes often
  (new and closed schools, owner type).
- GSI (lærertetthet, pupils, forsterket norsk; Udir's statistics portal, NLOD): new numbers once a
  year, in December. Udir's list of school years in the lærertetthet report is checked. When it has a
  new year, the reports are downloaded every night for 14 days, because Udir can load the numbers
  in more than one step (as with Elevundersøkelsen in 2026); after that they are not asked for again.
When a source has changed, create_map.py and school_details.py rebuild the site data, and site_pages.py
the pages for search engines under skoler/ and sitemap.xml.

Nasjonale prøver are published once a year (November) and imported by hand with nasjonale_prover.py
and import_exam_result.py (see README). The skolekretser (skolekretser.py) and Oslo's feeder list
(ungdomsskole_oslo.py) are not checked here either: refresh them by hand, then run create_map.py, school_details.py and site_pages.py.

Writes static/js/data-status.json: the day all sources were last checked and the day each source
last changed. The footer shows the check date. If a source cannot be reached, the old data is
kept, the check date is not moved, and the script exits with an error so the workflow shows it.
"""
import argparse
import datetime
import hashlib
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

import gsi

UDIR_TABLES = 'https://api.statistikkbanken.udir.no/api/rest/v2/Eksport'
ELEVUNDERSOKELSEN_TABLES = (148, 150)   # EUG - Indikator, EUG - Mobbing
NSR_CACHE = Path('cached-data/nsr-skoler.json')
STATUS_FILE = Path('static/js/data-status.json')
USER_AGENT = 'skolekartet.no data refresh'
GSI_RECHECK_DAYS = 14   # nights the GSI reports are downloaded again after a new year shows up


def run(*args):
    print(f"$ python {' '.join(args)}", flush=True)
    subprocess.run([sys.executable, *args], check=True)


def file_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None


def published_version(table, now):
    """When the table's newest update can be seen: its publication time once that has passed.
    While the publication time is still ahead, the data served is the earlier version, so the
    check waits; when the time passes the value changes and the tables are downloaded again."""
    updated, published = table['OppdatertDatoTid'], table.get('PubliseresDatoTid')
    if not published or published <= updated:
        return updated
    return published if published <= now else None


def udir_updated(now=None):
    """The newest published update of the Elevundersøkelsen tables, as listed by Udir.
    Udir's times are Norwegian local time without a zone; comparing with UTC only delays by an hour or two."""
    now = now or datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat()
    request = urllib.request.Request(UDIR_TABLES, headers={'User-Agent': USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        tables = json.load(response)
    tables = [t for t in tables if t['EksportID'] in ELEVUNDERSOKELSEN_TABLES]
    if len(tables) != len(ELEVUNDERSOKELSEN_TABLES):
        raise RuntimeError('Udir no longer lists the Elevundersøkelsen tables')
    versions = [v for v in (published_version(t, now) for t in tables) if v]
    return max(versions) if versions else None


def gsi_due(newest, cached, sources, today):
    """True when the GSI reports must be downloaded tonight. Remembers in sources the newest year
    Udir lists ("gsiYear") and the day it was first seen ("gsiSeen"); the reports are downloaded
    every night until GSI_RECHECK_DAYS have passed since then. A year that is already in the
    cache when the check first runs does not start the period."""
    if newest != sources.get('gsiYear'):
        sources['gsiYear'] = newest
        sources['gsiSeen'] = today if newest > cached else None
    seen = sources.get('gsiSeen')
    if not seen:
        return False
    return (datetime.date.fromisoformat(today) - datetime.date.fromisoformat(seen)).days < GSI_RECHECK_DAYS


def main():
    parser = argparse.ArgumentParser(description='Check the open sources and rebuild the site data when they change.')
    parser.add_argument('--rebuild', action='store_true', help='rebuild the site data even when nothing changed')
    args = parser.parse_args()

    today = datetime.date.today().isoformat()
    status = json.loads(STATUS_FILE.read_text(encoding='utf-8')) if STATUS_FILE.exists() else {}
    sources = status.setdefault('sources', {})
    changed, failed = [], []

    try:
        updated = udir_updated()
        if updated and updated != sources.get('elevundersokelsenUdir'):
            run('elevundersokelsen.py', '--refresh', '--indicators')
            sources['elevundersokelsenUdir'] = updated
            sources['elevundersokelsen'] = updated[:10]
            changed.append('Elevundersøkelsen')
    except Exception as error:  # keep the old data, report below
        failed.append(f'Elevundersøkelsen: {error}')

    try:
        cache = gsi.load_cache() or {}
        cached = max(cache.get('national', {}).get('laerertetthet', {}) or [''])
        newest = gsi.newest_year()
        if gsi_due(newest, cached, sources, today):
            before = file_hash(gsi.CACHE_FILE)
            run('gsi.py', '--refresh')
            if file_hash(gsi.CACHE_FILE) != before:
                sources['gsi'] = today
                changed.append(f'GSI {newest}')
    except Exception as error:
        failed.append(f'GSI: {error}')

    try:
        before = file_hash(NSR_CACHE)
        run('nsr.py', '--refresh')
        if file_hash(NSR_CACHE) != before:
            sources['nsr'] = today
            changed.append('NSR')
    except Exception as error:
        failed.append(f'NSR: {error}')

    if changed or args.rebuild:
        run('create_map.py')
        run('school_details.py')
        run('site_pages.py')

    if not failed:
        status['checked'] = today
    STATUS_FILE.write_text(json.dumps(status, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    print(f"Changed: {', '.join(changed) or 'nothing'}")
    if failed:
        print('Could not check: ' + '; '.join(failed), file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
