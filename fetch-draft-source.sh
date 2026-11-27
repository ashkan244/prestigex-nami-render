#!/usr/bin/env bash
set -euo pipefail

output="${1:?Pass the source output path}"
parts=$(mktemp)
trap 'rm -f "$parts"' EXIT
mkdir -p "$(dirname "$output")"
gh api "repos/${GITHUB_REPOSITORY}/releases" --paginate \
  --jq '.[] | select(.draft and .tag_name == "source-nami-interview") | .assets[] | select(.state == "uploaded" and (.name | test("^source-[0-9]{3}\\.part$"))) | [.name, (.id | tostring)] | @tsv' \
  | sort > "$parts"
test "$(wc -l < "$parts")" -eq 42
> "$output"
while read -r name asset_id; do
  gh api "repos/${GITHUB_REPOSITORY}/releases/assets/${asset_id}" -H 'Accept: application/octet-stream' >> "$output"
done < "$parts"
echo "6d6a017192e2b49b9795dcf68f73b945ba6cbd41a97d24890ad98de41cff6cab  $output" | sha256sum --check
