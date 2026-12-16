from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from subprocess import CompletedProcess
import json
from forma import git, snapshot, require_denied


class Policy(unittest.TestCase):
    @patch("forma.subprocess.run")
    def test_denial_requires_matching_sandbox_and_target(self, run):
        denial = dict(context="sandbox:forma", target="railway.com:443",
                      allowed=False, deny_kind="explicit")
        run.return_value = CompletedProcess([], 1, json.dumps(denial))
        require_denied("forma", "railway.com")
        for change in (dict(allowed=True), dict(target="other:443"), dict(context="global"),
                       dict(deny_kind="implicit"), dict(error="failed")):
            run.return_value = CompletedProcess([], 1, json.dumps(denial | change))
            with self.assertRaises(RuntimeError):
                require_denied("forma", "railway.com")
        run.return_value = CompletedProcess([], 1, "")
        with self.assertRaises(ValueError):
            require_denied("forma", "railway.com")


class Isolation(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.src = self.root / "repo"
        self.dest = self.root / "copy"
        self.src.mkdir()
        git(self.src, "init", "-q", "--template=")
        self.file("apps/b2b/page.tsx", "old content")
        self.commit()

    def file(self, name, value):
        path = self.src / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value)

    def commit(self):
        git(self.src, "add", "-f", ".")
        git(self.src, "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
            "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "commit", "-qm", "test")

    def test_isolation(self):
        for name in ("apps/b2b/.env.local", "apps/cms/appsettings.json", "apps/cms/umbraco/Data/x.db",
                     "apps/cms/wwwroot/media/test.jpg", "apps/b2c/.npmrc", "private.txt"):
            self.file(name, "hidden")
        self.file("apps/b2b/page.tsx", "committed")
        self.commit()
        self.file("apps/b2b/page.tsx", "modified")
        self.file("apps/b2b/untracked.ts", "private")
        snapshot(self.src, self.dest)
        self.assertEqual(git(self.dest, "rev-list", "--count", "HEAD").strip(), b"1")
        self.assertFalse(git(self.dest, "remote"))
        self.assertEqual(git(self.dest, "ls-files", "apps").strip(), b"apps/b2b/page.tsx")
        self.assertEqual((self.dest / "apps/b2b/page.tsx").read_text(), "committed")

    def test_symlink(self):
        (self.src / "apps/b2b/link").symlink_to("/tmp")
        self.commit()
        with self.assertRaises(ValueError):
            snapshot(self.src, self.dest)

    def test_secret(self):
        self.file("apps/b2b/key.ts", "-----BEGIN PRIVATE KEY-----")
        self.commit()
        with self.assertRaises(ValueError):
            snapshot(self.src, self.dest)


if __name__ == "__main__":
    unittest.main()
