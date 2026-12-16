"""Host-side launcher. Never mount the developer checkout in the VM."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
TOOLS = Path(__file__).resolve().parent
SBX = shutil.which("sbx") or str(Path.home() / ".local/bin/sbx")
DENY = ("umbraco-cms-production.up.railway.app", "*.railway.app", "railway.com",
        "*.railway.com", "*.railway.internal", "github.com", "api.github.com")
SOURCES = ("apps/b2b", "apps/b2c", "apps/storybook", "apps/cms", "packages/ui",
           "tests", "pnpm-lock.yaml", "package.json", "pnpm-workspace.yaml",
           "turbo.json", "README.md", ".gitignore")
PRIVATE = re.compile(r"(^|/)(\.env[^/]*|appsettings[^/]*|\.npmrc|\.netrc|\.ssh|\.git|"
                     r"\.codex|\.mcp\.json|umbraco/data|wwwroot/media|[^/]*\.(db.*|sqlite.*|pfx|pem|key|p12))(/|$)", re.I)
SECRET = re.compile(rb"-----BEGIN [A-Z ]*PRIVATE KEY|(?:ghp_|github_pat_|sk-proj-)[\w-]{20,}|"
                    rb"https?://[^/\s]+:[^/\s]+@|\bAKIA[A-Z0-9]{16}\b")


def git(folder, *args):
    return subprocess.check_output(["git", "-C", folder, *args])


def snapshot(root, dest):
    rev = git(root, "rev-parse", "HEAD").decode().strip()
    dest.mkdir(mode=0o700)
    entries = git(root, "ls-tree", "-rz", rev, "--", *SOURCES)
    for entry in entries.split(b"\0"):
        if not entry:
            continue
        meta, raw = entry.split(b"\t", 1)
        mode, _, oid = meta.split()
        name = raw.decode()
        if PRIVATE.search(name):
            continue
        if mode not in (b"100644", b"100755") or ".." in Path(name).parts or name.startswith("/"):
            raise ValueError(f"Unsupported Git entry: {name}")
        blob = git(root, "cat-file", "blob", oid.decode())
        if SECRET.search(blob):
            raise ValueError(f"Possible credential in {name}")
        path = dest / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(blob)
        path.chmod(0o700 if mode == b"100755" else 0o600)
    for name in ("AGENTS.md", "dev.sh", "fixture.mjs"):
        shutil.copyfile(TOOLS / name, dest / name)
    git(dest, "init", "-q", "--template=", "-b", "main")
    git(dest, "add", "-f", ".")
    git(dest, "-c", "user.name=Forma Sandbox", "-c", "user.email=sandbox@example.invalid",
        "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "commit", "-qm", "Snapshot " + rev)
    return git(dest, "rev-parse", "HEAD").decode().strip()


def sbx(*args, **kwargs):
    subprocess.run([SBX, *args], check=True, **kwargs)


def require_denied(name, host):
    target = host + ":443"
    check = subprocess.run([SBX, "policy", "check", "network", "--json",
                            "--sandbox", name, target], stdout=subprocess.PIPE)
    # sbx 0.56 reports a policy denial with status 1. Errors also return 1.
    result = json.loads(check.stdout)
    if (check.returncode != 1 or not isinstance(result, dict) or result.get("error")
            or result.get("allowed") is not False or result.get("deny_kind") != "explicit"
            or result.get("target") != target or result.get("context") != "sandbox:" + name):
        raise RuntimeError(f"No verified denial for {host}: {result}")
    print("Blocked by policy:", host)


def provision(name):
    sbx("policy", "allow", "network", "--sandbox", name, "--method", "GET,HEAD",
        "registry.npmjs.org:443")
    temporary = [
        ("nodejs.org:443", "/dist/v26.13.1/node-v26.13.1-linux-arm64.tar.gz"),
        ("deb.debian.org:443", "/debian/pool/main/g/gcc-14/libatomic1_14.2.0-19_arm64.deb"),
    ]
    added = []
    try:
        for host, path in temporary:
            sbx("policy", "allow", "network", "--sandbox", name, "--method", "GET", "--path", path, host)
            added.append((host, path))
        with (TOOLS / "setup.sh").open("rb") as setup:
            sbx("exec", "-i", name, "bash", "-s", stdin=setup)
    finally:
        for host, path in added:
            sbx("policy", "rm", "network", "--force", "--sandbox", name, "--method", "GET",
                "--path", path, "--resource", host)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["prepare", "create", "verify", "dev", "start", "review", "stop"])
    parser.add_argument("folder", nargs="?", type=Path)
    args = parser.parse_args()
    if args.action == "prepare":
        folder = Path(tempfile.mkdtemp(prefix="forma-", dir="/private/tmp" if Path("/private/tmp").exists() else None))
        base = snapshot(ROOT, folder / "source")
        (folder / "base").write_text(base)
        print(folder)
        return
    folder = args.folder.resolve() if args.folder else None
    if not folder or not re.fullmatch("forma-[a-z0-9_]{8}", folder.name):
        parser.error("Pass the folder printed by prepare")
    name = folder.name.replace("_", "-").rstrip("-")
    src = folder / "source"
    base = (folder / "base").read_text()
    if not re.fullmatch("[a-f0-9]{40,64}", base):
        raise ValueError("Invalid snapshot ID")
    if args.action == "create":
        if src.is_symlink() or git(src, "rev-parse", "HEAD").decode().strip() != base or git(src, "status", "--porcelain", "--ignored"):
            raise ValueError("Snapshot changed. Prepare a fresh copy.")
        sbx("create", "--clone", "--name", name,
            *(flag for host in DENY for flag in ("--deny-network", host)), "codex", str(src), cwd=folder)
    if args.action in ("create", "verify", "dev", "start"):
        for host in (DENY[0], "railway.com", "github.com", "api.github.com"):
            require_denied(name, host)
        sbx("exec", name, "sh", "-ec", """
            test -d /run/sandbox/source/.git
            grep -q ' /run/sandbox/source [^ ]* ro,' /proc/mounts
            test "$(git rev-list --max-parents=0 HEAD)" = "$1"
            test ! -e /run/sandbox/source/apps/b2b/.env.local
            test ! -e /run/sandbox/source/apps/b2c/.env.local
            test ! -e /run/sandbox/source/apps/cms/umbraco/Data
            test ! -e /run/sandbox/source/apps/cms/appsettings.json
            ! env | grep -Eq '^(UMBRACO_|RAILWAY_|ConnectionStrings__)' || exit 1
        """, "check", base)
        if args.action == "create":
            provision(name)
        sbx("policy", "ls", "--wide", name)
        sbx("exec", name, "node", "--test", "tests/product-price.test.mjs")
    if args.action == "dev":
        sbx("exec", name, "bash", "dev.sh")
    if args.action == "start":
        if input("Reviewed network policy and snapshot? Type START: ") == "START":
            sbx("run", "--name", name)
    if args.action == "review":
        with (folder / "review.patch").open("xb") as patch:
            sbx("exec", name, "git", "diff", "--no-ext-diff", "--no-textconv", "--binary", base, "HEAD", stdout=patch)
        print("Committed changes only. Inspect review.patch before applying anything.")
    if args.action == "stop":
        sbx("stop", name)


if __name__ == "__main__":
    main()
