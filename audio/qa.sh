#!/usr/bin/env bash
# Loudness and clipping report for every WAV in audio/files. Writes audio/qa/report.tsv.
# Uses ffmpeg ebur128 (integrated loudness, true peak) and astats (sample peak, clipped samples).
set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/qa/report.tsv"
mkdir -p "$DIR/qa"
printf 'file\tseconds\tlufs_integrated\ttrue_peak_dbtp\tsample_peak_dbfs\tclipped_samples\n' > "$OUT"
for f in "$DIR"/files/*.wav; do
  name="$(basename "$f")"
  e=$(ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1)
  lufs=$(printf '%s\n' "$e" | awk '/^ *I: /{v=$2} END{print v}')
  tp=$(printf '%s\n' "$e" | awk '/Peak:/{p=$2} END{print p}')
  sp=$(ffmpeg -hide_banner -nostats -i "$f" -af astats=metadata=0 -f null - 2>&1 | awk -F': ' '/Peak level dB/{v=$2} END{print v}')
  cl=$(/opt/py/bin/python3 -I -c "import wave,sys,array; w=wave.open(sys.argv[1]); a=array.array('h', w.readframes(w.getnframes())); print(sum(1 for x in a if abs(x)>=32767))" "$f")
  secs=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  printf '%s\t%.2f\t%s\t%s\t%s\t%s\n' "$name" "$secs" "$lufs" "$tp" "$sp" "$cl" >> "$OUT"
done
cat "$OUT"
