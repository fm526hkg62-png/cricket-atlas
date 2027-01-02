#!/bin/sh
# repin.sh   after pins have moved on this branch: every journey again, checked, with the table of what changed since HEAD in /tmp/changes.txt
cd "$(dirname "$0")/../.." && python3 data/journeys/build.py | tail -1 && python3 data/journeys/landmarks.py | cut -c1-120 && python3 data/journeys/check.py | tail -2 && python3 data/journeys/changes.py > /tmp/changes.txt; grep -h 'WAY\|LENGTH\|tours' /tmp/changes.txt; rm -rf data/journeys/__pycache__
