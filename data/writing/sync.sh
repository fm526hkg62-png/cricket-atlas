#!/bin/bash
# Commit first, then: data/writing/sync.sh   Brings in the other threads' work, settles descriptions.json by script, pushes to branch ground.
cd "$(git rev-parse --show-toplevel)" || exit 1
[ "$(git branch --show-current)" = ground ] || { echo 'not on branch ground'; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo 'commit your changes first'; git status --short; exit 1; }
for try in 1 2 3 4 5; do
  git fetch -q origin ground || { sleep 5; continue; }
  git rebase -q origin/ground >/dev/null 2>&1
  while [ -d "$(git rev-parse --git-path rebase-merge)" ] || [ -d "$(git rev-parse --git-path rebase-apply)" ]; do
    other=$(git diff --name-only --diff-filter=U | grep -v '^site/data/descriptions')
    if [ -n "$other" ]; then echo "Two threads changed the same file, which should not happen:"; echo "$other"; git rebase --abort; exit 1; fi
    git checkout -q --ours -- site/data/descriptions.json 2>/dev/null           # in a rebase "ours" is what the others pushed
    python3 data/writing/build.py --descriptions && git add -A site/data/descriptions site/data/descriptions.json || { git rebase --abort; exit 1; }
    GIT_EDITOR=true git rebase --continue >/dev/null 2>&1 || git diff --name-only --diff-filter=U | grep -q . || GIT_EDITOR=true git rebase --skip >/dev/null 2>&1
  done
  python3 data/texts.py --check || { echo 'the texts do not agree: python3 data/writing/build.py --descriptions, commit, and run this again'; exit 1; }
  git push -q origin ground && { git log --oneline -1; exit 0; }
  sleep $((try * 3))
done
echo 'not pushed'; exit 1
