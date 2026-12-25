#!/usr/bin/python3
"""Publish checked static GitHub builds. Never check out or execute repo code on the host."""
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

REMOTE = 'https://github.com/minimuscle/blog.git'
ROOT = Path('/var/lib/bug-report')
FILE = re.compile(r'index\.html|(?:assets|covers)/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|css|woff2|svg|webp|png|jpe?g|avif)')
SHA = re.compile('[a-f0-9]{40}')


def validate(folder):
    for item in folder.rglob('*'):
        name = item.relative_to(folder).as_posix()
        if item.is_symlink():
            raise ValueError('No symlinks allowed')
        if item.is_dir() and name in ('assets', 'covers'):
            continue
        if not FILE.fullmatch(name) or not item.is_file() or not item.stat().st_size:
            raise ValueError(f'Unexpected or empty file: {name}')
    index = folder / 'index.html'
    if not index.exists():
        raise ValueError('No entry point')
    html = index.read_text()
    assets = re.findall(r'(?:src|href)="/([^"?]+)"', html)
    if '<title>The Bug Report</title>' not in html or not any(x.endswith('.js') for x in assets):
        raise ValueError('Unexpected entry point')
    if not all(FILE.fullmatch(x) and (folder / x).is_file() for x in assets):
        raise ValueError('Missing referenced asset')


def activate(root, stage, sha):
    validate(stage)
    if not SHA.fullmatch(sha):
        raise ValueError('Invalid revision')
    releases = root / 'releases'
    releases.mkdir(exist_ok=True)
    target = releases / sha
    current = root / 'current'
    previous = current.resolve()
    stage.chmod(0o755)
    if not target.exists():
        stage.rename(target)
    validate(target)
    link = root / '.next'
    link.unlink(missing_ok=True)
    link.symlink_to(target)
    os.replace(link, current)
    print('Active source:', sha, flush=True)
    for path in releases.iterdir():
        if SHA.fullmatch(path.name) and path not in (target, previous):
            shutil.rmtree(path)


def git(*args):
    return subprocess.check_output(['git', *args], timeout=40)


def tips():
    refs = git('ls-remote', REMOTE, 'refs/heads/main', 'refs/heads/static').decode().splitlines()
    mapping = {ref: sha for sha, ref in (row.split() for row in refs)}
    return mapping['refs/heads/main'], mapping.get('refs/heads/static')


def deploy():
    main, bundle = tips()
    if not bundle or (ROOT / 'current').resolve().name == main:
        return
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        os.chdir(tmp)
        git('init', '--bare', '-q')
        git('fetch', '--quiet', '--depth=1', '--no-tags', REMOTE, 'refs/heads/static')
        if git('rev-parse', 'FETCH_HEAD').decode().strip() != bundle:
            return
        if git('show', '-s', '--format=%s', 'FETCH_HEAD').decode().strip() != main:
            print('Waiting for successful main build')
            return
        stage = Path(tmp) / 'www'
        stage.mkdir()
        files = git('ls-tree', '-rz', 'FETCH_HEAD').decode().split('\0')[:-1]
        if not files or len(files) > 2000:
            raise ValueError('Unexpected release size')
        size = 0
        for row in files:
            info, name = row.split('\t', 1)
            mode, kind, oid = info.split()
            if mode != '100644' or kind != 'blob' or not FILE.fullmatch(name):
                raise ValueError('Only regular static files are permitted')
            size += int(git('cat-file', '-s', oid))
            if size > 100 * 1024**2:
                raise ValueError('Release too large')
            path = stage / name
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(git('cat-file', 'blob', oid))
        if tips() == (main, bundle):
            activate(ROOT, stage, main)


if __name__ == '__main__':
    deploy()