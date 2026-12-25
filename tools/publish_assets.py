#!/usr/bin/env python3
"""Uploads the full-quality originals to GitHub Releases and writes catalog/release-map.json.

There is one release per category (originals-templates, originals-typography, originals-backgrounds,
originals-elements, originals-audio). Each release holds one file per catalog item, the original
bytes exactly as they are in the repo, plus a SHA256SUMS.txt file for checking downloads.
The originals in the repo are only read here, never changed or removed.

Run from the repo root after new files are rendered and the catalog is rebuilt:

    python3 tools/publish_assets.py                 # upload what is missing, then write the map
    python3 tools/publish_assets.py --dry-run       # print the plan only (no network writes)
    python3 tools/publish_assets.py --verify 5      # download 5 random assets and compare sha256

Then run `python3 catalog/build_catalog.py` (it adds the download links to the catalog) and commit
catalog/ and this file. The website build reads catalog/release-map.json from main.

Connection: uses the GitHub connection the environment already has. If GITHUB_TOKEN is set, it is
used as a bearer token. Tokens are never printed. Uploads are retried when the network or GitHub
is busy, and a file that is already on the release with the same size and checksum is skipped,
so the script can be run again after an interruption.

Requires: git, Python 3.8 or newer. No third-party packages.
"""
import argparse
import concurrent.futures
import hashlib
import json
import os
import random
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import datetime

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
CATALOG = os.path.join(REPO_ROOT, 'catalog', 'index.json')
MAP_PATH = os.path.join(REPO_ROOT, 'catalog', 'release-map.json')
CATEGORIES = ['templates', 'typography', 'backgrounds', 'elements', 'audio']
TAG_PREFIX = 'originals-'
SUMS_NAME = 'SHA256SUMS.txt'
API = 'https://api.github.com'
UPLOADS = 'https://uploads.github.com'
WORKERS = 3
RETRIES = 6


def die(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


def repo_slug():
    url = subprocess.run(['git', '-C', REPO_ROOT, 'remote', 'get-url', 'origin'],
                         capture_output=True, text=True).stdout.strip()
    m = re.search(r'github\.com[:/]([^/]+)/([^/]+?)(?:\.git)?/?$', url)
    if not m:
        die('origin is not a GitHub repository')
    return m.group(1), m.group(2)


def headers(ctype='application/json'):
    h = {'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28',
         'User-Agent': 'signal-desk-publish-assets'}
    if ctype:
        h['Content-Type'] = ctype
    tok = os.environ.get('GITHUB_TOKEN')
    if tok:
        h['Authorization'] = 'Bearer ' + tok
    return h


def call(method, url, body=None, data=None, ctype='application/json', allow=(), timeout=600):
    """One HTTP call with retries for busy or failing requests. Returns (status, parsed json or None)."""
    payload = data if data is not None else (json.dumps(body).encode() if body is not None else None)
    last = ''
    for attempt in range(RETRIES):
        try:
            req = urllib.request.Request(url, data=payload, method=method, headers=headers(ctype))
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
                return r.status, (json.loads(raw) if raw.strip() else None)
        except urllib.error.HTTPError as e:
            if e.code in allow:
                return e.code, None
            last = 'HTTP %d' % e.code
            if e.code in (403, 422, 429) or e.code >= 500:
                retry_after = e.headers.get('Retry-After') if e.headers else None
                wait = int(retry_after) if (retry_after or '').isdigit() else min(120, 5 * 2 ** attempt)
            else:
                die('%s %s failed: %s' % (method, url.split('?')[0], last))
        except (urllib.error.URLError, OSError, ValueError) as e:
            last = type(e).__name__
            wait = min(120, 5 * 2 ** attempt)
        time.sleep(wait)
    die('%s %s gave up after %d tries (%s)' % (method, url.split('?')[0], RETRIES, last))


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def asset_names(items):
    """Name on the release: the plain file name, or the whole path (with __) if the name repeats in its category."""
    count = {}
    for it in items:
        key = (it['category'], os.path.basename(it['file']))
        count[key] = count.get(key, 0) + 1
    names = {}
    for it in items:
        base = os.path.basename(it['file'])
        if count[(it['category'], base)] > 1:
            names[it['file']] = it['file'].replace('/', '__')
        else:
            names[it['file']] = base
    per_cat = {}
    for it in items:
        n = names[it['file']]
        if n in per_cat.setdefault(it['category'], set()):
            die('two files would share the release name %s' % n)
        per_cat[it['category']].add(n)
    return names


def ensure_release(owner, repo, cat, target):
    tag = TAG_PREFIX + cat
    base = '%s/repos/%s/%s/releases' % (API, owner, repo)
    st, rel = call('GET', '%s/tags/%s' % (base, tag), allow=(404,))
    if st == 200:
        return rel
    body = {'tag_name': tag, 'target_commitish': target, 'name': 'Originals: ' + cat,
            'body': ('Full-quality original files for the %s category, exactly as they are in the repo '
                     '(same bytes as the main branch). Each file has the same name as in the repo, or the '
                     'full path with __ when the name is shared. SHA256SUMS.txt lists a checksum for each file. '
                     'The website links here for downloads.') % cat,
            'draft': False, 'prerelease': False}
    st, rel = call('POST', base, body=body)
    print('created release %s' % tag)
    return rel


def list_assets(owner, repo, rel_id):
    out, page = {}, 1
    while True:
        url = '%s/repos/%s/%s/releases/%d/assets?per_page=100&page=%d' % (API, owner, repo, rel_id, page)
        _, rows = call('GET', url)
        for a in rows or []:
            out[a['name']] = a
        if not rows or len(rows) < 100:
            return out
        page += 1


def delete_asset(owner, repo, asset_id):
    call('DELETE', '%s/repos/%s/%s/releases/assets/%d' % (API, owner, repo, asset_id), allow=(404,))


def upload(owner, repo, rel, name, path, existing):
    """Uploads one file; replaces a same-name asset that is already on the release.

    A retry after a dropped connection can find the file already there (HTTP 422); in that case the
    asset is kept when its size matches, otherwise it is replaced.
    """
    if name in existing:
        delete_asset(owner, repo, existing[name]['id'])
    with open(path, 'rb') as f:
        data = f.read()
    url = '%s/repos/%s/%s/releases/%d/assets?name=%s' % (UPLOADS, owner, repo, rel['id'], urllib.parse.quote(name))
    for _ in range(3):
        st, row = call('POST', url, data=data, ctype='application/octet-stream', allow=(422,))
        if st != 422:
            return row
        cur = list_assets(owner, repo, rel['id']).get(name)
        if cur and cur.get('size') == len(data):
            return cur
        if cur:
            delete_asset(owner, repo, cur['id'])
    die('could not upload %s: the release keeps refusing it' % name)


def verify_download(url, want_sha, want_bytes):
    for attempt in range(RETRIES):
        try:
            h, n = hashlib.sha256(), 0
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'signal-desk-publish-assets'}), timeout=600) as r:
                for block in iter(lambda: r.read(1 << 20), b''):
                    h.update(block)
                    n += len(block)
            return h.hexdigest() == want_sha and n == want_bytes
        except (urllib.error.URLError, OSError):
            time.sleep(5 * 2 ** attempt)
    return False


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--dry-run', action='store_true', help='print the plan; no uploads or release changes')
    ap.add_argument('--verify', type=int, default=0, metavar='N', help='after uploading, download N random assets and compare')
    ap.add_argument('--category', action='append', choices=CATEGORIES, help='only this category (repeatable)')
    args = ap.parse_args()

    owner, repo = repo_slug()
    with open(CATALOG, encoding='utf-8') as f:
        items = [it for it in json.load(f)['items'] if (not args.category or it['category'] in args.category)]
    if not items:
        die('no catalog items found')
    names = asset_names(items)
    target = subprocess.run(['git', '-C', REPO_ROOT, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()

    t0 = time.time()
    local = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {pool.submit(sha256_file, os.path.join(REPO_ROOT, it['file'])): it['file'] for it in items}
        for fu in concurrent.futures.as_completed(futs):
            local[futs[fu]] = fu.result()
    for it in items:
        p = os.path.join(REPO_ROOT, it['file'])
        if os.path.getsize(p) != it['bytes']:
            die('size on disk differs from the catalog for %s; rebuild the catalog first' % it['file'])
    total = sum(it['bytes'] for it in items)
    print('Items: %d, total %.1f MB, hashed in %.0f s' % (len(items), total / 1048576.0, time.time() - t0))

    if args.dry_run:
        for cat in CATEGORIES:
            sub = [it for it in items if it['category'] == cat]
            if sub:
                print('  %-12s release %s%s: %d files, %.1f MB' % (cat, TAG_PREFIX, cat, len(sub),
                      sum(i['bytes'] for i in sub) / 1048576.0))
        renamed = [it['file'] for it in items if names[it['file']] != os.path.basename(it['file'])]
        print('Files that use a full-path release name: %d' % len(renamed))
        return

    releases, entries = {}, {}
    for cat in CATEGORIES:
        sub = [it for it in items if it['category'] == cat]
        if not sub:
            continue
        rel = ensure_release(owner, repo, cat, target)
        releases[cat] = rel
        existing = list_assets(owner, repo, rel['id'])
        todo = []
        for it in sub:
            name = names[it['file']]
            have = existing.get(name)
            digest = (have or {}).get('digest') or ''
            ok = have is not None and have.get('size') == it['bytes'] and (not digest or digest == 'sha256:' + local[it['file']])
            if ok:
                entries[it['file']] = name
            else:
                todo.append(it)
        print('%s: %d on release, %d to upload' % (cat, len(sub) - len(todo), len(todo)))
        if todo:
            with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
                futs = {pool.submit(upload, owner, repo, rel, names[it['file']],
                                    os.path.join(REPO_ROOT, it['file']), existing): it for it in todo}
                done = 0
                for fu in concurrent.futures.as_completed(futs):
                    it = futs[fu]
                    row = fu.result()
                    if not row or row.get('size') != it['bytes']:
                        die('upload of %s did not come back with the same size' % it['file'])
                    entries[it['file']] = names[it['file']]
                    done += 1
                    if done % 50 == 0 or done == len(todo):
                        print('  %s uploaded %d/%d' % (cat, done, len(todo)), flush=True)
        # checksum list for this category
        lines = ''.join('%s  %s\n' % (local[it['file']], names[it['file']]) for it in sub)
        sums_path = os.path.join(REPO_ROOT, 'catalog', '.' + cat + '-' + SUMS_NAME)
        with open(sums_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(lines)
        try:
            cur = list_assets(owner, repo, rel['id']).get(SUMS_NAME)
            upload(owner, repo, rel, SUMS_NAME, sums_path, {SUMS_NAME: cur} if cur else {})
        finally:
            os.remove(sums_path)

    out_files = {}
    for it in items:
        cat = it['category']
        name = entries.get(it['file'])
        if not name:
            continue
        rel_tag = TAG_PREFIX + cat
        out_files[it['file']] = {
            'category': cat,
            'asset': name,
            'bytes': it['bytes'],
            'sha256': local[it['file']],
            'url': 'https://github.com/%s/%s/releases/download/%s/%s' % (owner, repo, rel_tag, urllib.parse.quote(name)),
        }
    rmap = {
        'generated': datetime.date.today().isoformat(),
        'repo': '%s/%s' % (owner, repo),
        'releases': {cat: {'tag': TAG_PREFIX + cat,
                           'page': 'https://github.com/%s/%s/releases/tag/%s' % (owner, repo, TAG_PREFIX + cat),
                           'checksums': 'https://github.com/%s/%s/releases/download/%s/%s' % (owner, repo, TAG_PREFIX + cat, SUMS_NAME)}
                     for cat in releases},
        'files': out_files,
    }
    if args.category and os.path.exists(MAP_PATH):
        # Keep the entries of the categories not touched in this run.
        with open(MAP_PATH, encoding='utf-8') as f:
            prev = json.load(f)
        keep = {k: v for k, v in prev.get('files', {}).items() if v['category'] not in releases}
        rmap['files'] = dict(keep, **out_files)
        rmap['releases'] = dict(prev.get('releases', {}), **rmap['releases'])
    with open(MAP_PATH, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(rmap, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print('Wrote %s (%d files)' % (os.path.relpath(MAP_PATH, REPO_ROOT), len(out_files)))

    if args.verify:
        sample = random.sample(sorted(out_files), min(args.verify, len(out_files)))
        bad = 0
        for path in sample:
            info = out_files[path]
            ok = verify_download(info['url'], info['sha256'], info['bytes'])
            bad += 0 if ok else 1
            print('verify %s %s' % ('OK  ' if ok else 'FAIL', info['asset']))
        if bad:
            die('%d download(s) did not match' % bad)


if __name__ == '__main__':
    main()
