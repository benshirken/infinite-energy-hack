#!/bin/bash
# I.E.S. — launch the site in locked fullscreen (kiosk) on any Mac.
# Double-click this file. Press Cmd+Q to quit.
#
# Locked fullscreen needs a Chromium-family browser (Chrome, Brave or
# Edge). Safari has no kiosk mode, so if none of those are installed
# this will say so rather than quietly giving you ordinary fullscreen.

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PAGE="file://$DIR/index.html?kiosk=1"

if [ ! -f "$DIR/index.html" ]; then
  echo "Could not find index.html next to this launcher."
  echo "Keep this file in the same folder as the site."
  read -n 1 -s -r -p "Press any key to close."
  exit 1
fi

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BRAVE="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
EDGE="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"

# Separate profile dir so kiosk mode never disturbs a normal browser session.
PROFILE="${TMPDIR:-/tmp}/ies-kiosk-profile"

launch_kiosk() {
  "$1" --kiosk \
       --user-data-dir="$PROFILE" \
       --no-first-run \
       --no-default-browser-check \
       --disable-session-crashed-bubble \
       --disable-infobars \
       --autoplay-policy=no-user-gesture-required \
       "$PAGE" >/dev/null 2>&1 &
  sleep 1
}

if   [ -x "$CHROME" ]; then launch_kiosk "$CHROME"; exit 0
elif [ -x "$BRAVE"  ]; then launch_kiosk "$BRAVE";  exit 0
elif [ -x "$EDGE"   ]; then launch_kiosk "$EDGE";   exit 0
fi

# ---- no Chromium browser on this Mac ----
cat <<'MSG'

  ----------------------------------------------------------
   LOCKED FULLSCREEN NEEDS CHROME

   This Mac doesn't have Chrome, Brave or Edge installed.
   Safari has no kiosk mode, so it can only do ordinary
   fullscreen -- the kind where the toolbar reappears when
   you move the mouse to the top, and Esc gets you out.

   To get properly locked fullscreen:
     1. Install Google Chrome (free): google.com/chrome
     2. Double-click this launcher again

   For now, press Return and the site will open normally.
   Once it's open you can press Control+Command+F for
   ordinary fullscreen.
  ----------------------------------------------------------

MSG
read -r -p "  Press Return to open it normally (or close this window). "
open "file://$DIR/index.html"
exit 0
