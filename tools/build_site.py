#!/usr/bin/env python3
"""Rebuilds the Signal Desk Motion Pack gallery (GitHub Pages) from the latest main branch.

Run it from the root of this gh-pages checkout, after each new batch lands on main:

    python3 tools/build_site.py --publish

That fetches main, reads catalog/index.json from main, makes a light preview of every listed file
(plus any new media file already in a known folder) in files/, makes small poster pictures (thumbs/)
for videos and waveform pictures (waves/) for audio, writes the page list (data/index.json) and one
list file per category (data/<category>.<hash>.json), renders the page (index.html and the hashed
assets/ files) from tools/templates/, commits the result to gh-pages and pushes it. GitHub Pages
then shows the new items within a few minutes.

Without --publish the script only rebuilds the files in this folder, so you can look first.

Options:
  --publish     commit the rebuilt site to gh-pages and push it (the only step that changes GitHub)
  --no-fetch    do not fetch main first; use the main branch as it already is locally
  --ref REF     build from another git ref instead of origin/main

Nothing in the page is edited by hand: change tools/templates/ and this script, then rebuild.
Originals stay on main and on their GitHub releases; they are not copied into this branch.
Requires: git, ffmpeg and Python 3.8 or newer. Previews are cached outside this folder (see
PREVIEW_CACHE, or the SD_PREVIEW_CACHE variable).
"""
import argparse
import datetime
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

SITE_ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
TEMPLATE_DIR = os.path.join(SITE_ROOT, 'tools', 'templates')
PUBLISH_BRANCH = 'gh-pages'
SOURCE_BRANCH = 'main'
DATA_DIR = 'data'
ASSET_DIR = 'assets'
THUMB_DIR = 'thumbs'
WAVE_DIR = 'waves'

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

# Light previews: the copies the page plays. Originals on main are never changed.
PREVIEW_VERSION = 'p1'
PREVIEW_SHORT_SIDE = 540  # 540 x 960 for 9:16, 960 x 540 for 16:9, 540 x 540 for square
# One encoder thread each: PREVIEW_WORKERS runs side by side, so the machine is not oversubscribed.
MP4_ARGS = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart', '-an', '-threads', '1']
WEBM_ARGS = ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-auto-alt-ref', '0', '-row-mt', '1',
             '-deadline', 'realtime', '-cpu-used', '6', '-pix_fmt', 'yuva420p', '-an',
             '-threads', '1']  # keeps alpha
MP3_ARGS = ['-vn', '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k']
PREVIEW_WORKERS = 4
PREVIEW_TIMEOUT = 600
PREVIEW_WARN_BYTES = 400 * 1024 * 1024
BLOB_KEY = '_blob'  # full git blob hash (internal field), used to cache previews
# Finished previews are cached by blob hash, so a rebuild only encodes new or changed files.
PREVIEW_CACHE = os.environ.get('SD_PREVIEW_CACHE') or os.path.join(
    os.path.expanduser('~'), '.cache', 'signal-desk-previews')

POSTER_FILTER = 'scale=640:640:force_original_aspect_ratio=decrease:force_divisible_by=2'
WAVE_FILTER = 'showwavespic=s=480x120:colors=0x2DE2D0'
FFMPEG_TIMEOUT = 240
FFMPEG_WORKERS = 3
INTERNAL_PREFIX = '_'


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


def short_hash(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()[:8]


def read_template(name):
    path = os.path.join(TEMPLATE_DIR, name)
    if not os.path.isfile(path):
        die('template missing: tools/templates/%s' % name)
    with open(path, encoding='utf-8') as f:
        return f.read()


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    os.replace(tmp, path)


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
        theme = DEFAULT_THEME  # the page uses this theme when none is given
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
    """Returns {path: (size_in_bytes, blob_sha)} for every file on the ref."""
    out = git('ls-tree', '-r', '-l', '-z', '--full-tree', ref)
    files = {}
    for entry in out.split('\0'):
        meta, _, path = entry.partition('\t')
        parts = meta.split()
        if len(parts) == 4 and parts[1] == 'blob' and path:
            size = int(parts[3]) if parts[3].isdigit() else 0
            files[path] = (size, parts[2])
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


def load_release_map(ref):
    """Reads catalog/release-map.json from the ref (written by tools/publish_assets.py on main)."""
    raw = git('show', '%s:catalog/release-map.json' % ref, check=False)
    if not raw:
        return {}
    try:
        return json.loads(raw).get('files') or {}
    except (ValueError, AttributeError):
        warn('catalog/release-map.json on %s is not valid; download links point at main' % ref)
        return {}


def build_records(ref, chosen, tree, themes, release_map):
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
        size, sha = tree[path]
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
            'bytes': size,
            INTERNAL_PREFIX + 'sha': sha[:12],
            BLOB_KEY: sha,
        }
        rec.update({k: v for k, v in meta.items() if v is not None})
        rel = release_map.get(path) or {}
        if rel.get('url') and rel.get('bytes') == size:
            rec['download'] = rel['url']  # the original, on its GitHub release
            if rel.get('asset'):
                rec['download_name'] = rel['asset']
        records.append(rec)
    return records


def public_fields(rec):
    return {k: v for k, v in rec.items() if not k.startswith(INTERNAL_PREFIX)}


def preview_kind(rec):
    """The light copy the page plays: mp3 for audio, webm for transparent video (keeps the alpha), mp4 otherwise."""
    if rec['kind'] == 'audio':
        return 'mp3'
    return 'webm' if rec.get('has_alpha') is True else 'mp4'


def preview_cache_path(rec):
    # Keyed by the original's blob hash and the recipe version: an unchanged file is never encoded twice.
    return os.path.join(PREVIEW_CACHE, '%s-%s.%s' % (PREVIEW_VERSION, rec[BLOB_KEY], preview_kind(rec)))


def preview_scale(rec):
    """Scales the short side to PREVIEW_SHORT_SIDE; never enlarges (all sources so far are larger)."""
    w, h = rec.get('width'), rec.get('height')
    if not (w and h) or min(w, h) <= PREVIEW_SHORT_SIDE:
        return None
    return 'scale=%d:-2' % PREVIEW_SHORT_SIDE if h > w else 'scale=-2:%d' % PREVIEW_SHORT_SIDE


def run_ffmpeg_to(args, out_path):
    """Writes a preview to out_path (the file extension picks the format); True only if it came out non-empty."""
    d, base = os.path.split(out_path)
    tmp = os.path.join(d, '.part-' + base)
    try:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args + [tmp],
                           capture_output=True, timeout=PREVIEW_TIMEOUT)
        ok = r.returncode == 0 and os.path.isfile(tmp) and os.path.getsize(tmp) > 0
    except (subprocess.TimeoutExpired, OSError):
        ok = False
    if ok:
        os.replace(tmp, out_path)
    elif os.path.exists(tmp):
        os.remove(tmp)
    return ok


def encode_preview(rec, out_path):
    """Reads the original from main into a scratch folder (outside the site) and encodes the preview."""
    kind = preview_kind(rec)
    stage = tempfile.mkdtemp(prefix='sd-src-')
    try:
        src = os.path.join(stage, 'original' + os.path.splitext(rec['file'])[1].lower())
        with open(src, 'wb') as f:
            r = subprocess.run(['git', '-C', SITE_ROOT, 'cat-file', 'blob', rec[BLOB_KEY]],
                               stdout=f, stderr=subprocess.PIPE)
        if r.returncode != 0 or os.path.getsize(src) != rec['bytes']:
            return False
        if kind == 'mp3':
            args = ['-i', src] + MP3_ARGS
        else:
            # A transparent WebM source needs the VP9 decoder named before the input to keep its alpha.
            vp9 = ['-c:v', 'libvpx-vp9'] if (rec['ext'] == 'webm' and rec.get('has_alpha') is True) else []
            scale = preview_scale(rec)
            vf = ['-vf', scale] if scale else []
            args = ['-threads', '1'] + vp9 + ['-i', src] + vf + (WEBM_ARGS if kind == 'webm' else MP4_ARGS)
        return run_ffmpeg_to(args, out_path)
    finally:
        shutil.rmtree(stage, ignore_errors=True)


def make_previews(records):
    """Fills files/ with the light copy of every item. Originals are not copied into the site."""
    os.makedirs(PREVIEW_CACHE, exist_ok=True)
    files_dir = os.path.join(SITE_ROOT, 'files')
    if os.path.isdir(files_dir):
        shutil.rmtree(files_dir)
    os.makedirs(files_dir)

    jobs, queued, hits = [], set(), 0
    for r in records:
        cp = preview_cache_path(r)
        if os.path.isfile(cp) and os.path.getsize(cp) > 0:
            hits += 1
            continue
        if cp not in queued:
            queued.add(cp)
            jobs.append((r, cp))
    print('Previews: %d already cached, %d to encode' % (hits, len(jobs)))

    def work(job):
        r, cp = job
        return cp, encode_preview(r, cp)

    failed_cache = set()
    if jobs:
        with ThreadPoolExecutor(max_workers=PREVIEW_WORKERS) as pool:
            for cp, ok in pool.map(work, jobs):
                if not ok:
                    failed_cache.add(cp)

    made, failed = 0, []
    for r in records:
        cp = preview_cache_path(r)
        name = '%s.%s' % (r[INTERNAL_PREFIX + 'sha'], preview_kind(r))
        if cp in failed_cache or not (os.path.isfile(cp) and os.path.getsize(cp) > 0):
            failed.append(r['file'])
            r.pop('preview', None)  # the page then plays the original from main
            continue
        shutil.copyfile(cp, os.path.join(files_dir, name))
        r['preview'] = 'files/' + name
        made += 1
    for name in failed[:5]:
        warn('no preview for %s; the page plays it from main' % name)
    if failed:
        warn('%d preview(s) could not be made' % len(failed))
    print('Previews in site: %d ready, %d missing' % (made, len(failed)))


# ---------- posters and waveforms ----------

def run_ffmpeg(args, out_path):
    """Runs ffmpeg writing to out_path; returns True only if a non-empty file came out."""
    tmp = out_path + '.part.webp'
    try:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args + [tmp],
                           capture_output=True, timeout=FFMPEG_TIMEOUT)
        ok = r.returncode == 0 and os.path.isfile(tmp) and os.path.getsize(tmp) > 0
    except (subprocess.TimeoutExpired, OSError):
        ok = False
    if ok:
        os.replace(tmp, out_path)
    elif os.path.exists(tmp):
        os.remove(tmp)
    return ok


def make_poster(src, rec, out_path):
    # Transparent WebM needs the VP9 decoder named before the input; try the plain decode after it.
    vp9 = ['-c:v', 'libvpx-vp9'] if (src.endswith('.webm') and rec.get('has_alpha') is True) else []
    tail = ['-frames:v', '1', '-vf', POSTER_FILTER, '-pix_fmt', 'yuva420p',
            '-c:v', 'libwebp', '-quality', '72']
    attempts = [['-ss', '0.3'] + vp9, ['-ss', '0'] + vp9, ['-ss', '0']]
    for pre in attempts:
        if run_ffmpeg(pre + ['-i', src] + tail, out_path):
            return True
    return False


def make_wave(src, out_path):
    tail = ['-filter_complex', WAVE_FILTER, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80']
    return run_ffmpeg(['-i', src] + tail, out_path)


def build_art(records):
    """Makes one small picture per video (poster) and per audio file (waveform), cached by blob hash.
    Pictures are made from the light preview, so they match what the page plays."""
    have_ffmpeg = shutil.which('ffmpeg') is not None
    jobs = {}  # relative output path -> (kind, src path, record)
    for r in records:
        folder = WAVE_DIR if r['kind'] == 'audio' else THUMB_DIR
        rel = '%s/%s.webp' % (folder, r[INTERNAL_PREFIX + 'sha'])
        r[INTERNAL_PREFIX + 'art'] = rel
        out = os.path.join(SITE_ROOT, rel)
        if os.path.isfile(out) and os.path.getsize(out) > 0:
            continue
        if 'preview' in r and rel not in jobs:
            jobs[rel] = (r['kind'], os.path.join(SITE_ROOT, r['preview']), r)

    made = failed = 0
    have_already = sum(1 for r in records if os.path.isfile(os.path.join(SITE_ROOT, r[INTERNAL_PREFIX + 'art'])))
    if jobs and not have_ffmpeg:
        warn('ffmpeg not found: %d poster/waveform picture(s) not made; existing ones are kept' % len(jobs))
    elif jobs:
        for folder in (THUMB_DIR, WAVE_DIR):
            os.makedirs(os.path.join(SITE_ROOT, folder), exist_ok=True)

        def work(item):
            rel, (kind, src, rec) = item
            out = os.path.join(SITE_ROOT, rel)
            ok = make_wave(src, out) if kind == 'audio' else make_poster(src, rec, out)
            return rel, ok

        with ThreadPoolExecutor(max_workers=FFMPEG_WORKERS) as pool:
            for rel, ok in pool.map(work, jobs.items()):
                if ok:
                    made += 1
                else:
                    failed += 1
                    warn('could not make a picture for %s' % rel)

    keep = {r[INTERNAL_PREFIX + 'art'] for r in records}
    for r in records:
        out = os.path.join(SITE_ROOT, r[INTERNAL_PREFIX + 'art'])
        if os.path.isfile(out) and os.path.getsize(out) > 0:
            r['thumb'] = r[INTERNAL_PREFIX + 'art']
    for folder in (THUMB_DIR, WAVE_DIR):
        d = os.path.join(SITE_ROOT, folder)
        if not os.path.isdir(d):
            continue
        for name in os.listdir(d):
            rel = '%s/%s' % (folder, name)
            if rel not in keep:
                os.remove(os.path.join(d, name))
    print('Pictures: %d made, %d failed, %d already there' % (made, failed, have_already))


# ---------- page data ----------

def write_data(records, themes, raw_branch, sha, owner, repo, ref):
    data_dir = os.path.join(SITE_ROOT, DATA_DIR)
    os.makedirs(data_dir, exist_ok=True)
    keys = sorted({r['category'] for r in records},
                  key=lambda k: (ORDER.index(k) if k in ORDER else len(ORDER), k))
    cats, written = [], set()
    for k in keys:
        items = [public_fields(r) for r in records if r['category'] == k]
        body = json.dumps({'category': k, 'items': items}, ensure_ascii=False, separators=(',', ':')) + '\n'
        slug = re.sub(r'[^a-z0-9]+', '-', k.lower()).strip('-') or 'files'
        name = '%s.%s.json' % (slug, short_hash(body))
        write_text(os.path.join(data_dir, name), body)
        written.add(name)
        cats.append({'key': k, 'label': category_label(k), 'count': len(items), 'file': DATA_DIR + '/' + name})

    used_themes = []
    for t in themes:
        if any(r.get('theme') == t for r in records) and t not in used_themes:
            used_themes.append(t)
    for r in records:
        if r.get('theme') and r['theme'] not in used_themes:
            used_themes.append(r['theme'])

    doc = {
        'generated_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'owner': owner,
        'repo': repo,
        'source_branch': raw_branch,
        'source_commit': sha,
        'repo_url': 'https://github.com/%s/%s' % (owner, repo),
        'total': len(records),
        'categories': cats,
        'themes': used_themes,
    }
    write_text(os.path.join(data_dir, 'index.json'), json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n')
    for name in os.listdir(data_dir):
        if name.endswith('.json') and name != 'index.json' and name not in written:
            os.remove(os.path.join(data_dir, name))
    return doc


# ---------- page render ----------

def minify_css(text):
    parts = re.split(r'("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')', text)
    out = []
    for i, p in enumerate(parts):
        if i % 2 == 1:  # a quoted string: keep as is
            out.append(p)
            continue
        p = re.sub(r'/\*.*?\*/', '', p, flags=re.S)
        p = re.sub(r'\s+', ' ', p)
        p = re.sub(r'\s*([{};:,>])\s*', r'\1', p)
        out.append(p)
    return ''.join(out).strip() + '\n'


def minify_js(text):
    """Drops comment-only lines, indentation and blank lines. Line breaks are kept (no joins)."""
    out = []
    for line in text.split('\n'):
        s = line.strip()
        if not s or s.startswith('//') or (s.startswith('/*') and s.endswith('*/')):
            continue
        out.append(s)
    return '\n'.join(out) + '\n'


def render_page():
    css = minify_css(read_template('style.css'))
    js = minify_js(read_template('app.js'))
    html_t = read_template('index.html')
    if '{{CSS}}' not in html_t or '{{JS}}' not in html_t:
        die('tools/templates/index.html must contain {{CSS}} and {{JS}}')
    css_name = 'style.%s.css' % short_hash(css)
    js_name = 'app.%s.js' % short_hash(js)
    html = html_t.replace('{{CSS}}', css_name).replace('{{JS}}', js_name)

    assets = os.path.join(SITE_ROOT, ASSET_DIR)
    write_text(os.path.join(assets, css_name), css)
    write_text(os.path.join(assets, js_name), js)
    for name in os.listdir(assets):
        if name.endswith(('.css', '.js')) and name not in (css_name, js_name):
            os.remove(os.path.join(assets, name))
    write_text(os.path.join(SITE_ROOT, 'index.html'), html)
    write_text(os.path.join(SITE_ROOT, 'README.md'), read_template('README.md'))
    return css_name, js_name


def remove_old_catalog():
    old = os.path.join(SITE_ROOT, DATA_DIR, 'catalog.json')
    if os.path.isfile(old):
        os.remove(old)


def publish(sha, total):
    branch = (git('branch', '--show-current') or '').strip()
    if branch != PUBLISH_BRANCH:
        die('--publish must run on the %s branch (this folder is on %s)' % (PUBLISH_BRANCH, branch or 'no branch'))
    paths = [p for p in ('data', 'files', 'thumbs', 'waves', 'tools', 'assets', 'index.html', 'README.md', '.nojekyll')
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
    raw_branch = ref[len('origin/'):] if ref.startswith('origin/') else ref
    if raw_branch != SOURCE_BRANCH:
        warn('building from %s: the download links point at the %s branch on GitHub' % (ref, SOURCE_BRANCH))
    print('Building from %s (%s)' % (ref, sha[:7]))

    index = load_index(ref)
    themes = load_themes(ref)
    tree = tree_listing(ref)
    chosen = collect_items(ref, index, tree)
    if not chosen:
        die('no media items found on %s' % ref)
    records = build_records(ref, chosen, tree, themes, load_release_map(ref))
    originals_bytes = sum(r['bytes'] for r in records)

    make_previews(records)
    preview_bytes = sum(os.path.getsize(os.path.join(SITE_ROOT, r['preview'])) for r in records if 'preview' in r)
    if preview_bytes > PREVIEW_WARN_BYTES:
        warn('site previews are %.0f MB; the target is under %.0f MB' % (preview_bytes / 1048576.0, PREVIEW_WARN_BYTES / 1048576.0))
    build_art(records)
    remove_old_catalog()
    doc = write_data(records, themes, raw_branch, sha, owner, repo, ref)
    css_name, js_name = render_page()

    linked = sum(1 for r in records if 'download' in r)
    print('Items: %d. Originals on %s: %.1f MB (not in the site). Site previews: %.1f MB'
          % (doc['total'], raw_branch, originals_bytes / 1048576.0, preview_bytes / 1048576.0))
    print('Download links to release files: %d of %d' % (linked, doc['total']))
    for c in doc['categories']:
        print('  %-14s %3d' % (c['label'], c['count']))
    print('Page: index.html, assets/%s, assets/%s' % (css_name, js_name))
    if args.publish:
        publish(sha, doc['total'])
        print('Live site: https://%s.github.io/%s/' % (owner, repo))
    else:
        print('Files rebuilt in this folder. Run with --publish to push them to gh-pages.')


if __name__ == '__main__':
    main()
