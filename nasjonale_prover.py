"""
Nasjonale prøver from Udir's statistics portal, written as the CSV files import_exam_result.py reads.

Udir's statistikkbank exports the results as CSV by hand (see README, «Adding a New School Year»).
The same reports are open in the portal's API without login (NLOD):
    https://statistikkportalen.udir.no/api/rapportering/rest/v1/Statistikk/GSK/NasjonaleProever/
- report 4/1: 5. trinn
- report 1/1: 8. and 9. trinn (the map uses 8. trinn, like the ungdomstrinn export)
This script asks for engelsk, lesing and regning, all owner types and both sexes, with scale points,
uncertainty and the number of pupils who took the test, and writes the rows in the export's format:
UTF-16 LE, a "sep=\\t" line and the same columns, so a file from here and a file exported by hand
can be used the same way. Checked on 2025-26 (December 2026): every number equals the hand export
of February 2026; only the row order and the names of schools Udir has renamed since then differ.

    python nasjonale_prover.py 2026-27            # writes source-data/2026-27_<now>_Nasjonale_proever_*.csv
    python nasjonale_prover.py --years             # lists the school years Udir has published

Then run import_exam_result.py with the two files (the script prints the command).
"""
import argparse
import datetime
import json
import urllib.parse
import urllib.request
from pathlib import Path

API = 'https://statistikkportalen.udir.no/api/rapportering/rest/v1/Statistikk/GSK/NasjonaleProever/'
USER_AGENT = 'skolekartet.no data refresh (https://skolekartet.no)'
PROEVETYPER = '3_2_1'   # Engelsk, Lesing, Regning: the column order of the export
LEVELS = {
    # file suffix: (report, TrinnID, trinn name in the column headers)
    '5._trinn': ('4/1', 4, '5. årstrinn'),
    'ungdomstrinn': ('1/1', 7, '8. årstrinn'),
}
HEADER = ['EnhetNivaa', 'Nasjonaltkode', 'Fylkekode', 'Kommunekode', 'Organisasjonsnummer',
          'Nasjonalt', 'Fylke', 'Kommune', 'EnhetNavn']
MEASURES = ['Skalapoeng', 'Usikkerhet', 'Antall elever deltatt']


def _fetch_json(path, **params):
    url = API + path + ('?' + urllib.parse.urlencode(params) if params else '')
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Accept': 'application/json'})
    with urllib.request.urlopen(request, timeout=300) as response:
        return json.load(response)


def year_id(year):
    """'2026-27' -> 20262027, Udir's SkoleAarID."""
    start = int(year[:4])
    return int(f'{start}{start + 1}')


def published_years():
    values = _fetch_json(f'{LEVELS["5._trinn"][0]}/filterVerdier')
    return sorted(y['navn'] for y in values['SkoleAarID'])


def _rows(report, trinn_id, year):
    """The report rows: path of row ids (national.fylke.kommune.school) and the nine values."""
    data = _fetch_json(f'{report}/data', radSti='**', filter=(
        f'EnhetID(-12)_SkoleAarID({year_id(year)})_ProevetypeID({PROEVETYPER})_TrinnID({trinn_id})'
        '_EierformID(-10)_KjoennID(-10)_VisAntallRaderDeltatt(1)_VisMestringsnivaafordeling(0)'
        '_VisDeltakelsestatusfordeling(0)_GruppeID(-10)_VisMaaltall(0)'))
    subjects = [c['name'] for c in data['metadata']['columns'][1]]
    if subjects != ['Engelsk', 'Lesing', 'Regning']:
        raise RuntimeError(f'Unexpected subjects in the report: {subjects}')
    return data['rows']


def _units(report):
    """Udir's unit id -> (code, its parents' codes), from the report's unit list.
    Row ids of schools are the unit ids; fylker and kommuner are matched by name under their parent."""
    units = _fetch_json(f'{report}/filterVerdier')['EnhetID']
    by_index = {u['indeks']: u for u in units}
    schools, places = {}, {}
    for unit in units:
        if unit.get('nivaa') == 4:
            kommune = by_index[unit['forelder']]
            fylke = by_index[kommune['forelder']]
            schools[str(unit['id'])] = (unit['kode'], fylke['kode'], kommune['kode'])
        elif unit.get('nivaa') == 3:
            fylke = by_index[unit['forelder']]
            places[(fylke['navn'].strip(), unit['navn'].strip())] = unit['kode']
        elif unit.get('nivaa') == 2:
            places[(unit['navn'].strip(),)] = unit['kode']
    return schools, places


def build(year, suffix):
    report, trinn_id, trinn_name = LEVELS[suffix]
    schools, places = _units(report)
    lines = []
    fylke = kommune = None
    for row in _rows(report, trinn_id, year):
        depth = row['id'].count('.')
        name = row['navn']
        if depth == 0:
            cells = ['1', 'I', '00', '0000', 'I', 'Hele landet', 'Alle fylker', 'Alle kommuner', 'Alle skoler']
        elif depth == 1:
            fylke = (name, places[(name.strip(),)])
            cells = ['2', 'I', fylke[1], '0000', fylke[1], 'Hele landet', fylke[0], 'Alle kommuner', 'Alle skoler']
        elif depth == 2:
            kommune = (name, places[(fylke[0].strip(), name.strip())])
            cells = ['3', 'I', fylke[1], kommune[1], kommune[1], 'Hele landet', fylke[0], kommune[0], 'Alle skoler']
        else:
            orgnr, fylke_code, kommune_code = schools[row['id'].split('.')[-1]]
            if (fylke_code, kommune_code) != (fylke[1], kommune[1]):
                raise RuntimeError(f'{name}: kommune {kommune_code} in the unit list, {kommune[1]} in the report')
            cells = ['4', 'I', fylke[1], kommune[1], orgnr, 'Hele landet', fylke[0], kommune[0], name]
        lines.append((int(cells[0]), cells + row['data']))
    # National first, then fylker, kommuner and schools
    lines.sort(key=lambda line: line[0])
    columns = [f'{year}.{subject}.{trinn_name}.Alle eierformer.Alle kjønn.{measure}'
               for subject in ('Engelsk', 'Lesing', 'Regning') for measure in MEASURES]
    text = 'sep=\t\n' + '\t'.join(HEADER + columns) + '\n' + ''.join('\t'.join(cells) + '\n' for _, cells in lines)
    return text, len(lines)


def main():
    parser = argparse.ArgumentParser(description='Download nasjonale prøver from Udir as CSV files for import_exam_result.py.')
    parser.add_argument('year', nargs='?', help='school year, e.g. 2026-27')
    parser.add_argument('--years', action='store_true', help='list the school years Udir has published')
    parser.add_argument('--out', default='source-data', help='folder for the CSV files (default: source-data)')
    args = parser.parse_args()

    if args.years or not args.year:
        print('Published school years:', ', '.join(published_years()))
        return
    if args.year not in published_years():
        raise SystemExit(f'Udir has not published {args.year} yet')

    stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M')
    paths = []
    for suffix in LEVELS:
        text, count = build(args.year, suffix)
        path = Path(args.out) / f'{args.year}_{stamp}_Nasjonale_proever_{suffix}.csv'
        path.write_bytes(text.encode('utf-16-le'))
        print(f'Wrote {path}: {count} rows')
        paths.append(path)
    print('\nNext:\n    python import_exam_result.py ' + args.year + ' \\\n        "'
          + '" \\\n        "'.join(str(p) for p in paths) + '"')


if __name__ == '__main__':
    main()
