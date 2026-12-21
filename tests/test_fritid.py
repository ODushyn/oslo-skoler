import unittest

try:
    from tests import _path  # noqa: F401
except ImportError:
    import _path  # noqa: F401

import fritid


class ClassifyTest(unittest.TestCase):
    def test_kinds(self):
        self.assertEqual(fritid.classify({'leisure': 'playground'}), 'lekeplass')
        self.assertEqual(fritid.classify({'amenity': 'library', 'name': 'Deichman Tøyen'}), 'bibliotek')
        self.assertEqual(fritid.classify({'leisure': 'pitch', 'sport': 'basketball;skateboard'}), 'skatepark')
        self.assertEqual(fritid.classify({'amenity': 'community_centre', 'community_centre': 'youth_centre'}), 'fritidsklubb')
        self.assertIsNone(fritid.classify({'amenity': 'community_centre'}))
        self.assertIsNone(fritid.classify({'leisure': 'pitch', 'sport': 'soccer'}))

    def test_private_is_left_out(self):
        self.assertIsNone(fritid.classify({'leisure': 'playground', 'access': 'private'}))


class FinderTest(unittest.TestCase):
    CACHE = {'source': 'OSM', 'fetched': '2026-12-01', 'places': [
        {'kind': 'lekeplass', 'lat': 59.9100, 'lng': 10.7800, 'osm': 'node/1'},
        {'kind': 'lekeplass', 'lat': 59.9110, 'lng': 10.7800, 'osm': 'node/2'},
        {'kind': 'bibliotek', 'lat': 59.9200, 'lng': 10.7800, 'osm': 'node/3'},             # no name: left out
        {'kind': 'bibliotek', 'lat': 59.9250, 'lng': 10.7800, 'osm': 'node/4', 'name': 'Biblioteket'},
        {'kind': 'park', 'lat': 59.9600, 'lng': 10.7800, 'osm': 'node/5', 'name': 'For langt unna'},
    ]}

    def test_nearest_and_count(self):
        found = fritid.Finder(self.CACHE).for_school(59.9100, 10.7800)
        self.assertEqual(found['lekeplass']['count'], 2)
        self.assertEqual(found['lekeplass']['distance'], 0)
        self.assertEqual(found['bibliotek']['name'], 'Biblioteket')
        self.assertNotIn('park', found)

    def test_no_position(self):
        self.assertIsNone(fritid.Finder(self.CACHE).for_school(None, None))


class ForSchoolTest(unittest.TestCase):
    def test_clubs_by_postnummer(self):
        lag = {'source': 'Brreg', 'fetched': '2026-12-21',
               'postnummer': {'0657': [{'orgnr': '1', 'name': 'JORDAL IF', 'category': 'idrett', 'url': None}]}}
        result = fritid.for_school('880954342', None, None, (None, lag, {'880954342': '0657'}))
        self.assertEqual(result['lag']['postnummer'], '0657')
        self.assertEqual(result['lag']['clubs'][0]['name'], 'JORDAL IF')
        self.assertIsNone(fritid.for_school('999', None, None, (None, lag, {})))


if __name__ == '__main__':
    unittest.main()
