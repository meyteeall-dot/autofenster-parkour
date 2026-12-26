#!/bin/sh
# Vor jedem Update der Testseite ausführen: zählt die Version hoch und trägt die deutsche Uhrzeit ein
set -e
f="$(dirname "$0")/steuerung/index.html"
n=$(sed -n 's/.*id="ver">v0\.\([0-9]*\) .*/\1/p' "$f")
sed -i "s|id=\"ver\">v0\.$n [^<]*<|id=\"ver\">v0.$((n+1)) · $(TZ=Europe/Berlin date '+%d.%m.%Y, %H:%M')<|" "$f"
grep -o 'id="ver">[^<]*' "$f"
