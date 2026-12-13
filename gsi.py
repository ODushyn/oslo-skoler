"""
Teacher density, pupil numbers and forsterket opplæring i norsk per school, from GSI.

GSI (Grunnskolens informasjonssystem) counts every grunnskole on 1 October each year. Udir publishes
the numbers in its statistics portal without login (open statistics, Norsk lisens for offentlige
data, NLOD). Small numbers are hidden by Udir ("*") and stored as missing. Two kinds of report are used:

- Lærertetthet i ordinær undervisning, that is pupils per teacher in ordinary teaching, for 1.-4.,
  5.-7. and 8.-10. trinn.
  https://www.udir.no/tall-og-forskning/statistikk/statistikk-grunnskole/tall-for-larertetthet-i-grunnskolen/
- Number of pupils, and number of pupils with forsterket opplæring i norsk (særskilt norskopplæring).
  We store the share in percent.
  https://www.udir.no/tall-og-forskning/statistikk/statistikk-grunnskole/tall-om-elever-og-skoler/

In 2026 Udir moved GSI to a new system. Since then the school years from 2021-22 are in the table
«GSI_GSK» (reports 26/1 and 12/1), and the old table «GSI» (reports 2/4 and 1/8) only has the years
up to 2020-21. Each year is taken from the newest report that has it. A year no report has any more
keeps its numbers from the previous cache.

For each school (organisation number), its kommune and the whole country, every school year since
2014-15. Cached in cached-data/gsi.json. Refresh with:
    python gsi.py --refresh
"""
import argparse
import json
import urllib.parse
import urllib.request
from pathlib import Path

API = 'https://statistikkportalen.udir.no/api/rapportering/rest/v1/Statistikk/GSK/'
TRINN_GROUPS = {15: '1-4', 16: '5-7', 14: '8-10'}   # TrinnGruppeID, the same in old and new reports
TRINN_LABELS = {'1.-4. årstrinn': '1-4', '5.-7. årstrinn': '5-7', '8.-10. årstrinn': '8-10'}
# (report, filter without unit and year), newest first
LAERERTETTHET = [
    ('GSI_GSK/26/1', 'KommunalitetID(-10)_SpoersmaalID(4374)_TrinnGruppeID(15_16_14)'),
    ('GSI/2/4', 'KommunalitetID(-10)_SpoersmaalID(4)_TrinnGruppeID(15_16_14)'),
]
# Columns: pupils, pupils with forsterket opplæring i norsk
ELEVER = [
    ('GSI_GSK/12/1', 'KjoennID(-10)_KommunalitetID(-10)_SpoersmaalID(3834_3850)_TrinnID(-10)'),
    ('GSI/1/8', 'KjoennID(-10)_KommunalitetID(-10)_SpoersmaalID(1_3)_TrinnID(-10)'),
]
CACHE_FILE = Path('cached-data/gsi.json')
USER_AGENT = 'skolekartet.no data refresh (https://skolekartet.no)'
SOURCE_URL = 'https://www.udir.no/tall-og-forskning/statistikk/statistikk-grunnskole/tall-for-larertetthet-i-grunnskolen/'
KEYS = ('laerertetthet', 'elever', 'norsk')


def _fetch_json(path, **params):
    url = API + path + ('?' + urllib.parse.urlencode(params) if params else '')
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Accept': 'application/json'})
    with urllib.request.urlopen(request, timeout=300) as response:
        return json.load(response)


def _number(text):
    try:
        return float(str(text).replace(' ', '').replace('\u00a0', '').replace(',', '.'))
    except (TypeError, ValueError):
        return None


def year_name(year_id):
    """202510 -> '2025-26'."""
    start = int(str(year_id)[:4])
    return f'{start}-{str(start + 1)[2:]}'


def _units(table):
    """Udir's internal school id -> organisation number, and the school years in the report."""
    values = _fetch_json(f'{table}/filterVerdier')
    schools = {str(u['id']): u['kode'] for u in values['EnhetID'] if u.get('nivaa') == 4 and str(u['kode']).isdigit()}
    return schools, [y['id'] for y in values['TidID']]


def newest_year():
    """The newest school year in Udir's lærertetthet report, e.g. '2026-27' (for update_data.py)."""
    return max(year_name(y) for y in _units(LAERERTETTHET[0][0])[1])


def _data(table, year, rest):
    return _fetch_json(f'{table}/data', radSti='**', filter=f'EnhetID(-12)_{rest}_TidID({year})')


def _rows(data, schools):
    """(kind, key, values): the row path is national.fylke.kommune.school; kommuner by name."""
    for row in data['rows']:
        depth = row['id'].count('.')
        if depth == 0:
            yield 'national', None, row['data']
        elif depth == 2:
            yield 'kommune', row['navn'].strip(), row['data']
        elif depth == 3 and row['id'].split('.')[-1] in schools:
            yield 'school', schools[row['id'].split('.')[-1]], row['data']


def _trinn_columns(data):
    """The trinn group of each column, read from the column headers (old and new reports order them differently)."""
    for level in data['metadata']['columns']:
        groups = [TRINN_LABELS.get(column['name']) for column in level]
        if groups and all(groups):
            return groups
    raise RuntimeError('No trinn columns in the lærertetthet report')


def _put(result, kind, code, key, year, value):
    if value is None:
        return
    target = result['national'] if kind == 'national' else result[f'{kind}s'].setdefault(code, {})
    target.setdefault(key, {})[year] = value


def _by_year(reports):
    """school year id -> (report, filter, school ids) from the newest report that has the year."""
    chosen = {}
    for table, rest in reports:
        schools, years = _units(table)
        for year in years:
            chosen.setdefault(year, (table, rest, schools))
    return chosen


def _keep_missing_years(result, previous):
    """Years in the previous cache that no report has any more are kept as they were."""
    fetched = {y for unit in [result['national'], *result['kommunes'].values(), *result['schools'].values()]
               for key in KEYS for y in unit.get(key, {})}
    kept = set()
    units = [('national', None, previous.get('national', {}))]
    units += [('kommune', k, v) for k, v in previous.get('kommunes', {}).items()]
    units += [('school', k, v) for k, v in previous.get('schools', {}).items()]
    for kind, code, unit in units:
        for key in KEYS:
            for year, value in unit.get(key, {}).items():
                if year not in fetched:
                    _put(result, kind, code, key, year, value)
                    kept.add(year)
    if kept:
        print(f"Kept from the previous cache (no report has them now): {', '.join(sorted(kept))}")


def refresh_cache(path=CACHE_FILE):
    previous = load_cache(path) or {}
    result = {'source': 'Utdanningsdirektoratet, Grunnskolens informasjonssystem (GSI), NLOD',
              'sourceUrl': SOURCE_URL, 'national': {}, 'kommunes': {}, 'schools': {}}

    for year, (table, rest, schools) in sorted(_by_year(LAERERTETTHET).items()):
        name = year_name(year)
        data = _data(table, year, rest)
        groups = _trinn_columns(data)
        for kind, code, values in _rows(data, schools):
            # 0,00 means the unit has no pupils on that trinn (the new reports write it, the old left it empty)
            density = {group: _number(v) for group, v in zip(groups, values) if (_number(v) or 0) > 0}
            _put(result, kind, code, 'laerertetthet', name, density or None)
        print(f'Lærertetthet {name} ({table})')

    for year, (table, rest, schools) in sorted(_by_year(ELEVER).items()):
        name = year_name(year)
        for kind, code, values in _rows(_data(table, year, rest), schools):
            pupils, norsk = (_number(v) for v in values[:2])
            _put(result, kind, code, 'elever', name, int(pupils) if pupils else None)
            if pupils and norsk is not None:
                _put(result, kind, code, 'norsk', name, round(100 * norsk / pupils, 1))
        print(f'Elever {name} ({table})')

    _keep_missing_years(result, previous)
    path.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f"Saved GSI numbers for {len(result['schools'])} schools to {path} ({path.stat().st_size // 1024} kB)")
    return result


def load_cache(path=CACHE_FILE):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else None


# Which trinn group each school type shows: barneskole 1.-7. trinn (both groups), ungdomsskole 8.-10.
GROUPS_FOR = {'barneskole': ('1-4', '5-7'), 'ungdomsskole': ('8-10',)}


def latest_for(cache, orgnr, school_type):
    """Newest values for the map: lærertetthet for the school type's trinn (the highest group shown,
    so 5.-7. for barneskole), share with forsterket norsk, and the pupil count, with the school year."""
    school = (cache or {}).get('schools', {}).get(str(orgnr))
    if not school:
        return None
    out = {}
    density = school.get('laerertetthet') or {}
    for year in sorted(density, reverse=True):
        values = [density[year].get(g) for g in GROUPS_FOR.get(school_type, ())]
        values = [v for v in values if v is not None]
        if values:
            out['laerertetthet'] = values[-1]
            out['laerertetthetYear'] = year
            break
    for key in ('norsk', 'elever'):
        series = school.get(key) or {}
        if series:
            year = max(series)
            out[key] = series[year]
            out[key + 'Year'] = year
    return out or None


def history_for(cache, orgnr, kommune):
    """Every school year for the school page, with its kommune and the whole country beside it.

    {'kommune': name, 'rows': [{'year', 'laerertetthet': {group: value}, 'elever', 'norsk',
     'kommune': {...same keys}, 'national': {...same keys}}], 'source', 'sourceUrl'}
    """
    school = (cache or {}).get('schools', {}).get(str(orgnr))
    if not school:
        return None
    area = cache['kommunes'].get(kommune, {})
    pick = lambda unit, year: {k: unit.get(k, {}).get(year) for k in ('laerertetthet', 'elever', 'norsk')}
    years = sorted({y for k in ('laerertetthet', 'elever', 'norsk') for y in school.get(k, {})})
    return {'kommune': kommune if area else None, 'source': cache['source'], 'sourceUrl': cache['sourceUrl'],
            'rows': [dict(pick(school, y), year=y, kommune=pick(area, y) if area else None,
                          national=pick(cache['national'], y)) for y in years]}


def main():
    parser = argparse.ArgumentParser(description='GSI numbers per school from Udir.')
    parser.add_argument('--refresh', action='store_true', help='download again from Udir')
    args = parser.parse_args()
    if args.refresh or not CACHE_FILE.exists():
        refresh_cache()
    cache = load_cache()
    print(json.dumps(cache['national'], ensure_ascii=False)[:600])


if __name__ == '__main__':
    main()
