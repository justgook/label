#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/etc/profiles/per-user/$USER/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
echo "Keep this window open while printing. Press Control-C to stop Labelbench."
python3 -B server.py --open
if (( $? != 0 )); then read -k 1 '?Could not start Labelbench. Press any key to close.'; fi
