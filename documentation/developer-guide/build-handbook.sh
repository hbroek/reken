#!/bin/bash
# Build reken-developer-handbook.md: the cover followed by chapters 1-14.
# Usage: build-handbook.sh [output file]   (a relative path starts in this folder)
# The chapter-*.md files are the source; do not edit the output.
set -euo pipefail
cd "$(dirname "$0")"

out=${1:-reken-developer-handbook.md}
cover=img/rdh-cover.jpg
chapters=(chapter-{1..14}.md)

for file in "$cover" "${chapters[@]}"; do
  [ -f "$file" ] || { echo "Missing file: $file" >&2; exit 1; }
done

tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

{
  printf '![Reken Developer Handbook](%s)\n' "$cover"
  # A blank line before each chapter keeps its heading off the previous paragraph
  for chapter in "${chapters[@]}"; do
    printf '\n'
    awk '{print}' "$chapter"
  done
} > "$tmp"

# Fail if the handbook points at an image that does not exist
missing=0
while read -r image; do
  [ -f "$image" ] || { echo "Missing image: $image" >&2; missing=1; }
done < <(grep -oE '\]\(img/[^)]+\)' "$tmp" | sed -E 's/^\]\(//; s/\)$//')
[ "$missing" -eq 0 ] || exit 1

mkdir -p "$(dirname "$out")"
cat "$tmp" > "$out"
echo "Wrote $out"
