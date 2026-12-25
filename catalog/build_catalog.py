#!/usr/bin/env python3
"""Builds catalog/index.json and catalog/CATALOG.md from the files that actually exist in the repo.

Counts are taken from disk, not typed in: every rendered video or audio file under the category
folders is listed once. Run from anywhere:  python3 catalog/build_catalog.py
"""
import glob, json, os, re, subprocess, wave, datetime

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATS = {
    'templates': ('Motion graphics templates', ['templates/*/out/*.webm', 'templates/*/out/*.mp4', 'templates/*/out/*.mov']),
    'typography': ('Typography', ['typography/*/*/*.webm', 'typography/*/*/*.mp4', 'typography/*/*/*.mov']),
    'backgrounds': ('Backgrounds (looping)', ['backgrounds/*/*/*.mp4', 'backgrounds/*/*/*.webm']),
    'elements': ('Elements (transparent clips)', ['elements/*/*.webm', 'elements/*/*.mov']),
    'audio': ('Audio (sound effects and beds)', ['audio/files/*.wav']),
}


def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                          'stream=width,height,pix_fmt,r_frame_rate:format=duration,size', '-of', 'json', path],
                         capture_output=True, text=True).stdout
    j = json.loads(out or '{}')
    s = (j.get('streams') or [{}])[0]
    f = j.get('format', {})
    fps = s.get('r_frame_rate', '0/1')
    try:
        num, den = fps.split('/'); fps = round(float(num) / float(den), 2)
    except Exception:
        fps = None
    pix = s.get('pix_fmt')
    if path.endswith('.webm'):
        # ffprobe reports yuv420p for VP9 alpha, so ask the VP9 decoder directly.
        info = subprocess.run(['ffmpeg', '-hide_banner', '-c:v', 'libvpx-vp9', '-i', path, '-frames:v', '1', '-f', 'null', '-'],
                              capture_output=True, text=True).stderr
        m = re.search(r'Video: vp9.*?,\s*(yuva?\w*|rgba)\b', info)
        pix = m.group(1) if m else pix
    alpha = str(pix or '').startswith(('yuva', 'rgba', 'argb', 'gbrap'))
    return {'width': s.get('width'), 'height': s.get('height'), 'fps': fps,
            'seconds': round(float(f.get('duration', 0)), 2), 'has_alpha': alpha, 'pix_fmt': pix}


def audio_meta(path):
    with wave.open(path, 'rb') as w:
        return {'seconds': round(w.getnframes() / w.getframerate(), 2), 'sample_rate': w.getframerate(), 'channels': w.getnchannels()}


def qa_table():
    p = os.path.join(REPO, 'audio', 'qa', 'report.tsv')
    rows = {}
    if os.path.exists(p):
        with open(p) as f:
            head = f.readline().rstrip('\n').split('\t')
            for line in f:
                v = line.rstrip('\n').split('\t')
                if len(v) == len(head):
                    rows[v[0]] = dict(zip(head[1:], v[1:]))
    return rows


def load_release_map():
    """Download links written by tools/publish_assets.py (empty until the originals are uploaded)."""
    path = os.path.join(REPO, 'catalog', 'release-map.json')
    if not os.path.exists(path):
        return {}
    with open(path) as f:
        return json.load(f).get('files', {})


def main():
    qa = qa_table()
    releases = load_release_map()
    items = []
    seen = set()
    for key, (label, pats) in CATS.items():
        for pat in pats:
            for f in sorted(glob.glob(os.path.join(REPO, pat))):
                rel = os.path.relpath(f, REPO)
                if rel in seen:
                    continue
                seen.add(rel)
                rec = {'category': key, 'file': rel, 'bytes': os.path.getsize(f)}
                if f.endswith('.wav'):
                    rec.update(audio_meta(f))
                    q = qa.get(os.path.basename(f), {})
                    if q:
                        rec['lufs_integrated'] = q.get('lufs_integrated')
                        rec['true_peak_dbtp'] = q.get('true_peak_dbtp')
                        rec['clipped_samples'] = q.get('clipped_samples')
                    gen = os.path.join(REPO, 'audio', 'params.json')
                    if os.path.exists(gen):
                        for g in json.load(open(gen)):
                            if g['file'] == 'files/' + os.path.basename(f):
                                rec['generator'] = g['generator']
                                rec['params'] = g['params']
                else:
                    rec.update(probe(f))
                link = releases.get(rel)
                if link and link.get('bytes') == rec['bytes'] and link.get('url'):
                    rec['download'] = link['url']
                    rec['download_name'] = link.get('asset', os.path.basename(rel))
                items.append(rec)
    by_cat = {}
    for it in items:
        by_cat[it['category']] = by_cat.get(it['category'], 0) + 1
    summary = {'generated': datetime.date.today().isoformat(), 'total_files': len(items),
               'counts_by_category': {k: by_cat.get(k, 0) for k in CATS}, 'items': items}
    os.makedirs(os.path.join(REPO, 'catalog'), exist_ok=True)
    with open(os.path.join(REPO, 'catalog', 'index.json'), 'w') as f:
        json.dump(summary, f, indent=2)
    lines = ['# Catalog', '', f"Generated {summary['generated']} from the files in this repo. Total files: **{len(items)}**.", '',
             '| Category | Files |', '|---|---|']
    for k, (label, _) in CATS.items():
        lines.append(f"| {label} | {by_cat.get(k, 0)} |")
    lines += ['', 'Every visual file is listed once. Transparent clips say "alpha: yes" and are WebM (VP9 with alpha).', '']
    if releases:
        lines += ['Each file links to its full-quality original on a GitHub release (the "Original" column).', '']
    for k, (label, _) in CATS.items():
        sub = [i for i in items if i['category'] == k]
        if not sub:
            continue
        head = '| File | Size | Length | Details |' + (' Original |' if releases else '')
        lines += [f'## {label} ({len(sub)})', '', head, '|' + '---|' * (head.count('|') - 1)]
        for it in sub:
            if k == 'audio':
                det = f"{it['sample_rate']} Hz mono"
                if it.get('lufs_integrated') not in (None, '', '-70.0'):
                    det += f", {it['lufs_integrated']} LUFS, peak {it['true_peak_dbtp']} dBTP, clipped {it.get('clipped_samples')}"
                elif it.get('lufs_integrated') == '-70.0':
                    det += f", too short for loudness reading, peak {it['true_peak_dbtp']} dBTP"
            else:
                det = f"{it.get('width')}x{it.get('height')}, {it.get('fps')} fps, alpha: {'yes' if it.get('has_alpha') else 'no'}"
            row = f"| `{it['file']}` | {it['bytes'] // 1024} KB | {it.get('seconds')} s | {det} |"
            if releases:
                row += f" [original]({it['download']}) |" if it.get('download') else ' |'
            lines.append(row)
        lines.append('')
    with open(os.path.join(REPO, 'catalog', 'CATALOG.md'), 'w') as f:
        f.write('\n'.join(lines))
    print(json.dumps(summary['counts_by_category']), 'total', len(items))


if __name__ == '__main__':
    main()
