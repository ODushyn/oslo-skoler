import unittest

try:
    from tests import _path  # noqa: F401
except ImportError:
    import _path  # noqa: F401

import update_data


class GsiDueTest(unittest.TestCase):
    def test_year_already_cached_on_first_run(self):
        sources = {}
        self.assertFalse(update_data.gsi_due('2025-26', '2025-26', sources, '2026-12-14'))
        self.assertEqual(sources, {'gsiYear': '2025-26', 'gsiSeen': None})
        self.assertFalse(update_data.gsi_due('2025-26', '2025-26', sources, '2026-12-15'))

    def test_new_year_is_downloaded_for_14_nights(self):
        sources = {'gsiYear': '2025-26', 'gsiSeen': None}
        self.assertTrue(update_data.gsi_due('2026-27', '2025-26', sources, '2026-12-17'))
        self.assertEqual(sources['gsiSeen'], '2026-12-17')
        # The cache has the year now, but Udir can still add numbers
        self.assertTrue(update_data.gsi_due('2026-27', '2026-27', sources, '2026-12-30'))
        self.assertFalse(update_data.gsi_due('2026-27', '2026-27', sources, '2026-12-31'))

    def test_period_ends_also_when_the_year_never_gets_numbers(self):
        sources = {'gsiYear': '2026-27', 'gsiSeen': '2026-12-17'}
        self.assertFalse(update_data.gsi_due('2026-27', '2025-26', sources, '2027-01-05'))


class PublishedVersionTest(unittest.TestCase):
    def test_waits_for_publication(self):
        table = {'OppdatertDatoTid': '2026-12-02T08:00:00', 'PubliseresDatoTid': '2026-12-10T07:15:00'}
        self.assertIsNone(update_data.published_version(table, '2026-12-05T00:00:00'))
        self.assertEqual(update_data.published_version(table, '2026-12-10T08:00:00'), '2026-12-10T07:15:00')

    def test_published_before_update(self):
        table = {'OppdatertDatoTid': '2026-12-02T08:00:00', 'PubliseresDatoTid': '2026-11-01T00:00:00'}
        self.assertEqual(update_data.published_version(table, '2026-12-05T00:00:00'), '2026-12-02T08:00:00')


if __name__ == '__main__':
    unittest.main()
