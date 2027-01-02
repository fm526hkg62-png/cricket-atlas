#!/bin/bash
# Once in each container, about five minutes: the libraries and the index of Wikipedia's dump (287 MB, 1.2 GB unpacked).
set -e
python3 -c 'import PIL, shapely' 2>/dev/null || pip install -q pillow shapely
D="${WRITING:-$HOME/work/writing}/dump"; mkdir -p "$D"
if [ ! -s "$D/offsets.txt" ]; then
  curl -sS --retry 4 -A ResearchFetcher/1.0 https://dumps.wikimedia.org/enwiki/20261201/enwiki-20261201-pages-articles-multistream-index.txt.bz2 | bunzip2 > "$D/idx.txt"
  cut -d: -f1 "$D/idx.txt" | sort -nu > "$D/offsets.txt"
fi
wc -l "$D/offsets.txt"; df -h "$D" | tail -1
