#!/bin/bash
# Commits what you changed in your own lane and pushes it to the branch `ground`, where several threads push at once.
# usage: data/survey/push.sh "message" [paths]     paths: what to commit, by default the survey's own folders
# The files that scripts make (surveys, shapes.json, air.csv) are never merged by hand: after the rebase build.py makes them again.
set -e
cd "$(git rev-parse --show-toplevel)"; msg="$1"; shift || true
[ -n "$msg" ] || { echo 'give a message'; exit 1; }
paths=("$@"); [ ${#paths[@]} -gt 0 ] || paths=(data/survey data/weather site/data/surveys site/data/relief site/data/shapes.json site/data/air.csv site/data/days)
made='^site/data/(surveys/.*\.json|shapes\.json|air\.csv)$'; who=(-c user.name=Claude -c user.email=noreply@anthropic.com)
find data/survey -name __pycache__ -prune -exec rm -rf {} +
for p in "${paths[@]}"; do [ -e "$p" ] && git add -A "$p"; done
if ! git diff --cached --quiet; then git "${who[@]}" commit -qm "$msg" ${TRAILER:+-m "$TRAILER"}; fi
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo 'other files are changed and not committed:'; git status --short; exit 1; }
for try in 1 2 3 4 5 6; do
  git fetch -q origin ground
  if ! git "${who[@]}" rebase origin/ground >/dev/null 2>&1; then
    while [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; do
      for f in $(git diff --name-only --diff-filter=U); do
        if [[ $f =~ $made ]]; then git checkout --theirs -- "$f" 2>/dev/null || git checkout --ours -- "$f"; git add "$f"   # mine for now: build.py puts the other lane's part in
        else echo "two threads changed $f: settle it with the other thread. Nothing was pushed."; git rebase --abort; exit 1; fi
      done
      GIT_EDITOR=true git "${who[@]}" rebase --continue >/dev/null 2>&1 || git diff --name-only --diff-filter=U | grep -q . || { git rebase --abort; echo 'the rebase stopped. Nothing was pushed.'; exit 1; }
    done
  fi
  python3 data/survey/build.py; find data/survey -name __pycache__ -prune -exec rm -rf {} +
  git add site/data/surveys site/data/shapes.json site/data/air.csv
  git diff --cached --quiet || git "${who[@]}" commit -qm "Shared survey files made again by script" ${TRAILER:+-m "$TRAILER"}
  if git push -q origin HEAD:ground 2>/dev/null; then git log --oneline -1; git status -sb | head -1; exit 0; fi
  sleep $((try * 3))
done
echo 'the push was refused six times'; exit 1
