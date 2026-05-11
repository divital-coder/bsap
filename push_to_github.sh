#!/usr/bin/env bash
# =====================================================================
# One-shot: turn this folder into a fresh public GitHub repo "bsap".
# Pushes app/ + report/ + slide deck + figures.
# Skips venv/, dash-bio/, LaTeX build artifacts (see .gitignore).
# Run from inside the project folder.
# =====================================================================
set -euo pipefail
cd "$(dirname "$0")"

# 1. Initialise git + identity (scoped to this repo only)
git init -b main
git config user.name  "Divyansh Goyal"
git config user.email "divyansh@symbolicmind.ai"

# 2. Stage and commit only what's not gitignored
echo "▸ Staging files…"
git add -A
echo
echo "▸ Files to be committed (preview):"
git diff --cached --stat | tail -20
echo
git commit -m "Initial commit: BSAP final-year project + slide deck"

# 3. Create the public repo and push (requires: gh auth status → Logged in)
gh repo create bsap --public --source=. --remote=origin --push

echo
echo "✓ Done. Repo URL:"
gh repo view --json url -q .url
