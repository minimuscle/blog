import tempfile
import unittest
from pathlib import Path

from publish import activate, validate


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.stage = self.root / 'staging'
        (self.stage / 'assets').mkdir(parents=True)
        (self.stage / 'index.html').write_text('<title>The Bug Report</title><script src="/assets/app.js"></script>')
        (self.stage / 'assets/app.js').write_text('test')

    def test_missing_chunk(self):
        (self.stage / 'assets/app.js').unlink()
        with self.assertRaises(ValueError):
            validate(self.stage)

    def test_no_symlinks_or_executable_files(self):
        file = self.stage / 'assets/other.js'
        file.symlink_to('app.js')
        with self.assertRaises(ValueError):
            validate(self.stage)
        file.unlink()
        (self.stage / 'file.php').touch()
        with self.assertRaises(ValueError):
            validate(self.stage)

    def test_cutover_and_failed_release(self):
        for n in range(3):
            import shutil
            next_dir = self.root / f'next-{n}'
            shutil.copytree(self.stage, next_dir)
            activate(self.root, next_dir, str(n)*40)
        current = self.root / 'current'
        self.assertEqual(current.resolve().name, '2'*40)
        self.assertTrue((self.root / 'releases' / ('1'*40)).exists())
        (self.stage / 'index.html').unlink()
        with self.assertRaises(ValueError):
            activate(self.root, self.stage, '3'*40)
        self.assertEqual(current.resolve().name, '2'*40)