#!/usr/bin/env python3
"""Rebuilds the Signal Desk Motion Pack gallery (GitHub Pages) from the latest main branch.

Run it from the root of this gh-pages checkout, after each new batch lands on main:

    python3 tools/build_site.py --publish

That fetches main, reads catalog/index.json from main, copies every listed file (plus any new
media file already in a known folder) into files/, rewrites data/catalog.json, commits the
result to gh-pages and pushes it. GitHub Pages then shows the new items within a few minutes.

Without --publish the script only rebuilds the files in this folder, so you can look first.

Options:
  --publish     commit the rebuilt site to gh-pages and push it (the only step that changes GitHub)
  --no-fetch    do not fetch main first; use the main branch as it already is locally
  --ref REF     build from another git ref instead of origin/main

The page itself (index.html, assets/) is not rewritten by this script. Edit it here by hand.
Requires: git, Python 3.8 or newer. No other packages.
"""
import argparse
import datetime
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import urllib.parse

SITE_ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
PUBLISH_BRANCH = 'gh-pages'
SOURCE_BRANCH = 'main'

MEDIA_EXT = {'.webm', '.mp4', '.mov', '.m4v', '.wav', '.mp3', '.m4a', '.ogg', '.aac', '.flac'}
AUDIO_EXT = {'.wav', '.mp3', '.m4a', '.ogg', '.aac', '.flac'}
# Known labels; any other category key gets a readable label automatically.
LABELS = {
    'templates': 'Templates',
    'typography': 'Typography',
    'backgrounds': 'Backgrounds',
    'elements': 'Elements',
    'audio': 'Audio',
}
ORDER = ['templates', 'typography', 'backgrounds', 'elements', 'audio']
DEFAULT_THEME = 'signal-teal'
FALLBACK_THEMES = ['signal-teal', 'breaking-red', 'finance-green', 'night-gold', 'paper-light']
# File-name prefixes that are not part of the item's name.
PREFIXES = ('type-', 'bg-', 'element-', 'sfx-', 'bed-')
STOPWORDS = {'a', 'an', 'and', 'of', 'the'}
SIZE_WARN_BYTES = 800 * 1024 * 1024  # GitHub Pages sites should stay under 1 GB


def die(msg):
    print('ERROR: ' + msg, file=sys.stderr)
    sys.exit(1)


def warn(msg):
    print('WARNING: ' + msg)


def git(*args, check=True):
    r = subprocess.run(['git', '-C', SITE_ROOT, *args], capture_output=True, text=True)
    if check and r.returncode != 0:
        die('git %s failed: %s' % (args[0], (r.stderr or r.stdout).strip()))
    return r.stdout if r.returncode == 0 else None


def repo_slug():
    url = (git('remote', 'get-url', 'origin') or '').strip()
    m = re.search(r'github\.com[:/]([^/]+)/([^/]+?)(?:\.git)?/?$', url)
    if not m:
        die('origin is not a GitHub repository; cannot build raw download links')
    return m.group(1), m.group(2)


def title_words(text):
    words = [w for w in re.split(r'[-_\s]+', text) if w]
    return ' '.join(w[:1].upper() + w[1:] for w in words)


def category_label(key):
    return LABELS.get(key, title_words(key))


def describe(path, category, meta, themes):
    """Turns a file path into a readable name, variant, theme and tags."""
    stem, ext = os.path.splitext(os.path.basename(path))
    ext = ext.lower()
    kind = 'audio' if ext in AUDIO_EXT else 'video'
    base, variant, theme = stem, '', None
    m = re.search(r'--([a-z0-9][a-z0-9-]*)$', stem)
    if m:
        base = stem[:m.start()]
        suffix = m.group(1)
        if suffix in themes:
            theme = suffix
        else:
            variant = suffix
    core = base
    for pre in PREFIXES:
        if core.startswith(pre):
            core = core[len(pre):]
            break
    name = title_words(core) or title_words(stem)
    if kind == 'video' and theme is None and category != 'audio':
        theme = DEFAULT_THEME  # the renderer uses this theme when none is given
    tags = []
    for tok in re.split(r'[-_\s]+', core.lower()):
        if tok and tok not in STOPWORDS and tok not in tags and not tok.isdigit():
            tags.append(tok)
    if variant:
        tags.append(variant)
    if kind == 'audio':
        if stem.startswith('bed-'):
            tags.append('music bed')
        elif stem.startswith('sfx-'):
            tags.append('sound effect')
    alpha = meta.get('has_alpha')
    if kind == 'video':
        if alpha is True:
            tags.append('transparent')
        elif alpha is False:
            tags.append('full picture')
        if category == 'backgrounds':
            tags.append('loop')
    if meta.get('height') and meta.get('width') and meta['height'] > meta['width']:
        tags.append('vertical')
    seen, clean = set(), []
    for t in tags:
        t = t.strip().lower()
        if t and t not in seen:
            seen.add(t)
            clean.append(t)
    return {
        'name': name,
        'variant': title_words(variant) if variant else '',
        'theme': theme,
        'tags': clean,
        'kind': kind,
    }


def load_index(ref):
    raw = git('show', '%s:catalog/index.json' % ref, check=False)
    if raw is None:
        die('catalog/index.json not found on %s. Rebuild the catalog on main first.' % ref)
    try:
        return json.loads(raw)
    except ValueError as e:
        die('catalog/index.json on %s is not valid JSON: %s' % (ref, e))


def load_themes(ref):
    raw = git('show', '%s:brand/brand.json' % ref, check=False)
    if raw:
        try:
            themes = list((json.loads(raw).get('themes') or {}).keys())
            if themes:
                return themes
        except ValueError:
            pass
    return FALLBACK_THEMES


def tree_listing(ref):
    """Returns {path: size_in_bytes} for every file on the ref."""
    out = git('ls-tree', '-r', '-l', '-z', '--full-tree', ref)
    files = {}
    for entry in out.split('\0'):
        meta, _, path = entry.partition('\t')
        parts = meta.split()
        if len(parts) == 4 and parts[1] == 'blob' and path:
            files[path] = int(parts[3]) if parts[3].isdigit() else 0
    return files


def collect_items(ref, index, tree):
    chosen = []  # (path, category, index_meta)
    seen = set()
    for it in index.get('items', []):
        path, cat = it.get('file'), it.get('category')
        if not path or not cat:
            warn('catalog entry without file or category skipped: %r' % (it,))
            continue
        if path in seen:
            continue
        if path not in tree:
            warn('listed in the catalog but not on %s, skipped: %s' % (ref, path))
            continue
        if os.path.splitext(path)[1].lower() not in MEDIA_EXT:
            warn('not a media file, skipped: %s' % path)
            continue
        seen.add(path)
        chosen.append((path, cat, it))
    # Media added to a known category folder after the catalog was last rebuilt.
    folder_cat = {}
    for path, cat, _ in chosen:
        folder_cat.setdefault(path.split('/')[0], cat)
    extras = []
    for path in sorted(tree):
        top = path.split('/')[0]
        if path in seen or top not in folder_cat or '/' not in path:
            continue
        if os.path.splitext(path)[1].lower() not in MEDIA_EXT:
            continue
        if re.search(r'(^|/)(frames|tmp|work|scratch|node_modules)(/|$)', path):
            continue
        extras.append((path, folder_cat[top], {}))
        seen.add(path)
    if extras:
        warn('%d media file(s) not in the catalog yet were added anyway; rebuild the catalog on main to list them properly' % len(extras))
    return chosen + extras


def build_records(ref, chosen, tree, themes, owner, repo):
    records = []
    for path, cat, it in chosen:
        ext = os.path.splitext(path)[1].lower()
        meta = {
            'seconds': it.get('seconds'),
            'width': it.get('width'),
            'height': it.get('height'),
            'fps': it.get('fps'),
            'has_alpha': it.get('has_alpha'),
            'sample_rate': it.get('sample_rate'),
            'channels': it.get('channels'),
        }
        desc = describe(path, cat, meta, themes)
        quoted = urllib.parse.quote(path, safe='/')
        rec = {
            'id': re.sub(r'[^a-z0-9]+', '-', path.lower()).strip('-'),
            'category': cat,
            'name': desc['name'],
            'variant': desc['variant'],
            'theme': desc['theme'],
            'tags': desc['tags'],
            'kind': desc['kind'],
            'ext': ext.lstrip('.'),
            'file': path,
            'src': 'files/' + quoted,
            'raw': 'https://raw.githubusercontent.com/%s/%s/%s/%s' % (owner, repo, SOURCE_BRANCH, quoted),
            'bytes': tree.get(path, it.get('bytes') or 0),
        }
        rec.update({k: v for k, v in meta.items() if v is not None})
        records.append(rec)
    return records


def copy_media(ref, records, dest):
    wanted = {r['file'] for r in records}
    if os.path.isdir(dest):
        shutil.rmtree(dest)
    os.makedirs(dest)
    proc = subprocess.Popen(
        ['git', '-C', SITE_ROOT, '--literal-pathspecs', 'archive', '--format=tar', ref, '--', *sorted(wanted)],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    copied = set()
    with tarfile.open(fileobj=proc.stdout, mode='r|') as tar:
        for member in tar:
            if not member.isfile() or member.name not in wanted:
                continue
            name = os.path.normpath(member.name)
            if name.startswith('..') or os.path.isabs(name):
                die('unsafe path in archive: %s' % member.name)
            out = os.path.join(dest, name)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            src = tar.extractfile(member)
            with open(out, 'wb') as f:
                shutil.copyfileobj(src, f)
            copied.add(member.name)
    err = proc.stderr.read().decode('utf-8', 'replace')
    proc.stdout.close()
    rc = proc.wait()
    if rc != 0:
        die('git archive failed: %s' % err.strip())
    missing = wanted - copied
    if missing:
        die('%d file(s) could not be copied from %s, first: %s' % (len(missing), ref, sorted(missing)[0]))
    for r in records:
        local = os.path.join(dest, r['file'])
        if os.path.getsize(local) != r['bytes']:
            die('size mismatch after copy: %s' % r['file'])


def write_catalog(path, ref, sha, records, themes, owner, repo):
    cats = []
    keys = sorted({r['category'] for r in records}, key=lambda k: (ORDER.index(k) if k in ORDER else len(ORDER), k))
    for k in keys:
        cats.append({'key': k, 'label': category_label(k), 'count': sum(1 for r in records if r['category'] == k)})
    used_themes = []
    for t in themes:
        if any(r.get('theme') == t for r in records) and t not in used_themes:
            used_themes.append(t)
    for r in records:
        if r.get('theme') and r['theme'] not in used_themes:
            used_themes.append(r['theme'])
    doc = {
        'generated_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'source_branch': ref,
        'source_commit': sha,
        'repo_url': 'https://github.com/%s/%s' % (owner, repo),
        'total': len(records),
        'categories': cats,
        'themes': used_themes,
        'items': records,
    }
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
        f.write('\n')
    os.replace(tmp, path)
    return doc


def publish(sha, total):
    branch = (git('branch', '--show-current') or '').strip()
    if branch != PUBLISH_BRANCH:
        die('--publish must run on the %s branch (this folder is on %s)' % (PUBLISH_BRANCH, branch or 'no branch'))
    paths = [p for p in ('data', 'files', 'tools', 'assets', 'index.html', 'README.md', '.nojekyll')
             if os.path.exists(os.path.join(SITE_ROOT, p))]
    git('add', '-A', '--', *paths)
    if not (git('diff', '--cached', '--name-only') or '').strip():
        print('Nothing changed since the last publish; nothing to push.')
        return False
    git('commit', '-q', '-m', 'Rebuild gallery from main at %s (%d items)' % (sha[:7], total))
    r = subprocess.run(['git', '-C', SITE_ROOT, 'push', 'origin', PUBLISH_BRANCH], capture_output=True, text=True)
    if r.returncode != 0:
        die('push to %s was rejected or failed: %s' % (PUBLISH_BRANCH, (r.stderr or r.stdout).strip()))
    print('Pushed the rebuilt site to %s.' % PUBLISH_BRANCH)
    return True


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--publish', action='store_true', help='commit and push the rebuilt site to gh-pages')
    ap.add_argument('--no-fetch', action='store_true', help='do not fetch main first')
    ap.add_argument('--ref', default=None, help='git ref to build from (default: origin/main)')
    args = ap.parse_args()

    owner, repo = repo_slug()
    if args.ref:
        ref = args.ref
    else:
        ref = 'origin/%s' % SOURCE_BRANCH
        if not args.no_fetch:
            git('fetch', '--quiet', 'origin', '+refs/heads/%s:refs/remotes/origin/%s' % (SOURCE_BRANCH, SOURCE_BRANCH))
    sha = (git('rev-parse', '--verify', '%s^{commit}' % ref) or '').strip()
    if not sha:
        die('cannot find %s' % ref)
    print('Building from %s (%s)' % (ref, sha[:7]))

    index = load_index(ref)
    themes = load_themes(ref)
    tree = tree_listing(ref)
    chosen = collect_items(ref, index, tree)
    if not chosen:
        die('no media items found on %s' % ref)
    records = build_records(ref, chosen, tree, themes, owner, repo)
    total_bytes = sum(r['bytes'] for r in records)
    if total_bytes > SIZE_WARN_BYTES:
        warn('site media is %.0f MB; GitHub Pages sites should stay under 1 GB' % (total_bytes / 1048576.0))

    copy_media(ref, records, os.path.join(SITE_ROOT, 'files'))
    doc = write_catalog(os.path.join(SITE_ROOT, 'data', 'catalog.json'), ref, sha, records, themes, owner, repo)

    print('Items: %d, media size: %.1f MB' % (doc['total'], total_bytes / 1048576.0))
    for c in doc['categories']:
        print('  %-14s %3d' % (c['label'], c['count']))
    if args.publish:
        publish(sha, doc['total'])
        print('Live site: https://%s.github.io/%s/' % (owner, repo))
    else:
        print('Files rebuilt in this folder. Run with --publish to push them to gh-pages.')


if __name__ == '__main__':
    main()
