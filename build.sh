#!/bin/sh
# Kokoaa src-kansion osat yhdeksi index.html-tiedostoksi
set -e
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script>'; cat src/engine.js src/log.js src/foes.js src/heroes.js src/news.js src/ui.js; echo '</script></body></html>'; } > index.html
echo "index.html koottu"
