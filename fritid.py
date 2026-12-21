"""
Fritid near each school, for «Fritid i nærheten» on the school page. Two open sources:

1. OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), from the same Geofabrik extract as anlegg.py
   (source-data/osm/norway-latest.osm.pbf, read locally with osmium):
   - lekeplass:     leisure=playground, within 400 m (how many, and the nearest)
   - bibliotek:     amenity=library with a name, the nearest within 3 km
   - park:          leisure=park with a name, the nearest within 1 km
   - fritidsklubb:  amenity=youth_centre, or amenity=community_centre with community_centre=youth_centre,
                    with a name, the nearest within 3 km
   - skatepark:     leisure=pitch with sport=skateboard (or leisure=skatepark), within 2 km
   - skøytebane:    leisure=ice_rink, within 3 km
   access=private/no is always left out. Cached in cached-data/fritid-osm.json.

2. Lag og foreninger: Frivillighetsregisteret (Brønnøysundregistrene, NLOD) gives the organisations and their
   category; Enhetsregisteret (NLOD) their business address. Kept: the categories Idrett (1200), Kunst og kultur
   (1100) and Barne- og ungdomsorganisasjoner (13100), still registered and not bankrupt or being wound up.
   From Kunst og kultur only names that point to children (korps, barnekor, dans, teater, ungdom …).
   They are matched to the school by postnummer: the school's address from Nasjonalt skoleregister (NSR).
   A club's registered address is often where a board member lives, not where it trains, so the page says
   «registrert i postnummer …» and only shows names with a link (the club's website, or its page in
   Enhetsregisteret). Never the address. Cached in cached-data/fritid-lag.json and
   cached-data/skole-postnummer.json.

    python fritid.py --osm         # read the OpenStreetMap extract (a few minutes)
    python fritid.py --lag         # download the registers (about 15 minutes, polite)
    python fritid.py               # print what was found per school

school_details.py adds both to each school's detail file as "fritid".
"""
import argparse
import concurrent.futures
import datetime
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

import anlegg

OSM_CACHE = Path('cached-data/fritid-osm.json')
LAG_CACHE = Path('cached-data/fritid-lag.json')
POST_CACHE = Path('cached-data/skole-postnummer.json')
SCHOOL_DATA = Path('static/js/school-data.json')
USER_AGENT = 'skolekartet.no data refresh (https://skolekartet.no)'
FRIVILLIG_API = 'https://data.brreg.no/frivillighetsregisteret/api/frivillige-organisasjoner'
ENHET_API = 'https://data.brreg.no/enhetsregisteret/api/enheter'
NSR_URL = 'https://data-nsr.udir.no/v4/enhet/'
CATEGORIES = {'1200': 'idrett', '1100': 'kultur', '13100': 'barn og unge'}
# «Kunst og kultur» also has publishers, adult choirs and event firms; only names that point to children count
KULTUR_FOR_CHILDREN = re.compile(r'korps|barnekor|ungdomskor|jentekor|guttekor|kulturskole|\bdans|teater|ungdom|\bbarn|junior|\bunge?\b|speider', re.I)

# kind: (radius in metres, name needed)
KINDS = {'lekeplass': (400, False), 'bibliotek': (3000, True), 'park': (1000, True),
         'fritidsklubb': (3000, True), 'skatepark': (2000, False), 'skoytebane': (3000, False)}
WANTED = [('leisure', 'playground'), ('amenity', 'library'), ('leisure', 'park'), ('amenity', 'youth_centre'),
          ('amenity', 'community_centre'), ('leisure', 'pitch'), ('leisure', 'skatepark'), ('leisure', 'ice_rink')]


def _get_json(url, params=None):
    full = f'{url}?{urllib.parse.urlencode(params)}' if params else url
    request = urllib.request.Request(full, headers={'User-Agent': USER_AGENT, 'Accept': 'application/json'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3)


def classify(tags):
    """The fritid kind of an OSM object, or None"""
    if tags.get('access') in ('private', 'no'):
        return None
    leisure, amenity = tags.get('leisure'), tags.get('amenity')
    sports = set((tags.get('sport') or '').replace(' ', '').split(';'))
    if leisure == 'playground':
        return 'lekeplass'
    if amenity == 'library':
        return 'bibliotek'
    if leisure == 'park':
        return 'park'
    if amenity == 'youth_centre' or (amenity == 'community_centre' and tags.get('community_centre') == 'youth_centre'):
        return 'fritidsklubb'
    if leisure == 'skatepark' or (leisure == 'pitch' and 'skateboard' in sports):
        return 'skatepark'
    if leisure == 'ice_rink':
        return 'skoytebane'
    return None


def read_osm(path=anlegg.EXTRACT_FILE):
    import osmium  # pip install osmium; only needed when reading the extract

    tag_filter = osmium.filter.TagFilter(*WANTED)
    processor = osmium.FileProcessor(str(path)).with_locations().with_areas(tag_filter).with_filter(tag_filter)
    places = []
    for obj in processor:
        if obj.is_node():
            points, osm = [obj.location], f'node/{obj.id}'
        elif obj.is_area():
            points = [n.location for ring in obj.outer_rings() for n in ring]
            osm = f"{'way' if obj.from_way() else 'relation'}/{obj.orig_id()}"
        else:
            continue
        tags = dict(obj.tags)
        kind = classify(tags)
        points = [p for p in points if p.valid()]
        if not kind or not points:
            continue
        place = {'kind': kind, 'lat': round(sum(p.lat for p in points) / len(points), 6),
                 'lng': round(sum(p.lon for p in points) / len(points), 6), 'osm': osm}
        if tags.get('name'):
            place['name'] = tags['name']
        places.append(place)
    fetched = datetime.date.fromtimestamp(path.stat().st_mtime).isoformat()
    OSM_CACHE.write_text(json.dumps({'source': anlegg.SOURCE, 'fetched': fetched, 'places': places},
                                    ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    counts = {}
    for p in places:
        counts[p['kind']] = counts.get(p['kind'], 0) + 1
    print(f'Saved {len(places)} places to {OSM_CACHE}: {counts}')


class Finder:
    """Fritid places near a point (a coarse grid, as anlegg.Finder)"""

    def __init__(self, cache):
        self.cache = cache
        self.grid = {}
        for p in cache['places']:
            self.grid.setdefault((int(p['lat'] * 20), int(p['lng'] * 10)), []).append(p)

    def for_school(self, lat, lng):
        if lat is None or lng is None:
            return None
        found = {}
        row, col = int(lat * 20), int(lng * 10)
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                for p in self.grid.get((row + dr, col + dc), []):
                    radius, named = KINDS[p['kind']]
                    d = anlegg._distance(lat, lng, p['lat'], p['lng'])
                    if d <= radius and (p.get('name') or not named):
                        found.setdefault(p['kind'], []).append((d, p))
        result = {}
        for kind, hits in found.items():
            d, p = min(hits, key=lambda h: h[0])
            entry = {'distance': int(round(d, -1)), 'osm': f'https://www.openstreetmap.org/{p["osm"]}'}
            if p.get('name'):
                entry['name'] = p['name']
            if kind == 'lekeplass':
                entry['count'] = len(hits)
            result[kind] = entry
        return result


# ── Lag og foreninger ────────────────────────────────────────────────────────────────────────────────
def _organisations():
    """{orgnr: category} for the wanted ICNPO categories, from all of Frivillighetsregisteret"""
    wanted, after, pages = {}, None, 0
    while True:
        params = {'size': 100}   # the API's largest page
        if after:
            params['searchAfter'] = after
        data = _get_json(FRIVILLIG_API, params)
        orgs = data.get('_embedded', {}).get('frivilligeOrganisasjoner', [])
        if not orgs:
            break
        for org in orgs:
            if org.get('frivilligOrganisasjonsstatus') != 'frivilligOrganisasjonsstatus.innfoert':
                continue
            numbers = [c.get('icnpoNummer') for c in org.get('icnpoKategorier') or []]
            first = next((CATEGORIES[n] for n in numbers if n in CATEGORIES), None)
            if first:
                wanted[org['organisasjonsnummer']] = first
        after = orgs[-1]['organisasjonsnummer']
        pages += 1
        if pages % 100 == 0:
            print(f'  Frivillighetsregisteret: {pages} pages, {len(wanted)} kept')
        time.sleep(0.2)
    return wanted


def _units(orgnrs):
    """Name, postnummer and website from Enhetsregisteret, 100 at a time; leaves out closed ones"""
    units, numbers = {}, sorted(orgnrs)
    for start in range(0, len(numbers), 100):
        data = _get_json(ENHET_API, {'organisasjonsnummer': ','.join(numbers[start:start + 100]), 'size': 100})
        for unit in data.get('_embedded', {}).get('enheter', []):
            if unit.get('konkurs') or unit.get('underAvvikling') or unit.get('underTvangsavviklingEllerTvangsopplosning') \
                    or unit.get('slettedato'):
                continue
            address = unit.get('forretningsadresse') or unit.get('postadresse') or {}
            if not address.get('postnummer'):
                continue
            site = unit.get('hjemmeside')
            units[unit['organisasjonsnummer']] = {
                'name': unit['navn'], 'postnummer': address['postnummer'],
                'url': (site if site.startswith('http') else f'https://{site}') if site else None}
        if start % 5000 == 0:
            print(f'  Enhetsregisteret: {start}/{len(numbers)}')
        time.sleep(0.2)
    return units


def _school_postnummer():
    """{orgnr: postnummer} from each school's NSR page (its visiting address), cached"""
    cache = json.loads(POST_CACHE.read_text(encoding='utf-8')) if POST_CACHE.exists() else {}
    orgnrs = sorted({s['orgnr'] for s in json.loads(SCHOOL_DATA.read_text(encoding='utf-8'))['schools'] if s.get('orgnr')})
    todo = [o for o in orgnrs if o not in cache]
    print(f'  NSR: {len(todo)} schools to look up')

    def look_up(orgnr):
        try:
            unit = _get_json(NSR_URL + orgnr)
        except Exception as error:
            print(f'  {orgnr}: {type(error).__name__}')
            return orgnr, None, False
        address = unit.get('Beliggenhetsadresse') or unit.get('Postadresse') or {}
        return orgnr, address.get('Postnummer'), True

    # A few at a time (NSR answers slowly one by one), still well within polite use
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for i, (orgnr, code, ok) in enumerate(pool.map(look_up, todo), 1):
            if ok:
                cache[orgnr] = code
            if i % 200 == 0:
                POST_CACHE.write_text(json.dumps(dict(sorted(cache.items())), indent=0), encoding='utf-8')
                print(f'  NSR {i}/{len(todo)}')
    POST_CACHE.write_text(json.dumps(dict(sorted(cache.items())), indent=0), encoding='utf-8')
    return cache


def refresh_lag():
    postnummer = _school_postnummer()
    wanted = _organisations()
    print(f'  {len(wanted)} organisations in the wanted categories')
    units = _units(wanted)
    school_codes = set(filter(None, postnummer.values()))
    by_code = {}
    for orgnr, unit in units.items():
        if unit['postnummer'] not in school_codes:
            continue
        by_code.setdefault(unit['postnummer'], []).append(
            {'orgnr': orgnr, 'name': unit['name'], 'category': wanted[orgnr], 'url': unit['url']})
    for clubs in by_code.values():
        clubs.sort(key=lambda c: c['name'].lower())
    LAG_CACHE.write_text(json.dumps({'source': 'Frivillighetsregisteret og Enhetsregisteret (Brønnøysundregistrene)',
                                     'fetched': datetime.date.today().isoformat(), 'postnummer': by_code},
                                    ensure_ascii=False, indent=0), encoding='utf-8')
    print(f'Saved clubs for {len(by_code)} postnummer ({sum(len(c) for c in by_code.values())} clubs) to {LAG_CACHE}')


def load():
    """(osm finder or None, lag cache or None, school postnummer {orgnr: code})"""
    finder = Finder(json.loads(OSM_CACHE.read_text(encoding='utf-8'))) if OSM_CACHE.exists() else None
    lag = json.loads(LAG_CACHE.read_text(encoding='utf-8')) if LAG_CACHE.exists() else None
    post = json.loads(POST_CACHE.read_text(encoding='utf-8')) if POST_CACHE.exists() else {}
    return finder, lag, post


def for_school(orgnr, lat, lng, loaded):
    """The detail file's "fritid": places near the school and clubs registered in its postnummer"""
    finder, lag, post = loaded
    places = finder.for_school(lat, lng) if finder else None
    code = post.get(orgnr)
    clubs = [c for c in ((lag or {}).get('postnummer', {}).get(code, []) if code else [])
             if c['category'] != 'kultur' or KULTUR_FOR_CHILDREN.search(c['name'])]
    if not places and not clubs:
        return None
    result = {}
    if places is not None:
        result.update({'places': places, 'source': finder.cache['source'], 'fetched': finder.cache['fetched']})
    if clubs:
        result['lag'] = {'postnummer': code, 'clubs': clubs, 'source': lag['source'], 'fetched': lag['fetched']}
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--osm', action='store_true', help='read the OpenStreetMap extract')
    parser.add_argument('--lag', action='store_true', help='download the registers of clubs')
    args = parser.parse_args()
    if args.osm:
        read_osm()
    if args.lag:
        refresh_lag()
    loaded = load()
    schools = json.loads(SCHOOL_DATA.read_text(encoding='utf-8'))['schools']
    found = [for_school(s.get('orgnr'), s.get('lat'), s.get('lng'), loaded) for s in schools]
    for kind in KINDS:
        print(f'  {kind}: {sum(1 for f in found if f and kind in f.get("places", {}))} schools')
    print(f'  lag og foreninger: {sum(1 for f in found if f and f.get("lag"))} schools')
