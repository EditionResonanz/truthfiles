# Startseite Truth Files – mehrsprachig

- Vorlage: `src/landing.html` (Platzhalter `{{schluessel}}`)
- Texte: `src/i18n/<kürzel>.json`, eine Datei je Sprache, gleiche Schlüssel wie `de.json`
- Veröffentlichte Sprachen und Standardsprache: `src/site.json`
- Bauen: `python3 tools/build.py` → `/<kürzel>/index.html`, `/index.html` (Sprachweiche: gespeicherte Wahl, sonst Browsersprache, sonst Standard), `/sitemap.xml`
- Neue Sprache: `de.json` kopieren, übersetzen, `audio`/`play_url` anpassen, Prolog nach `lp/audio/<kürzel>_prolog.mp3`, Kürzel in `site.json` ergänzen, bauen. Das Skript bricht ab, wenn ein Schlüssel fehlt.
- Gemeinsame Dateien (Bilder, Schriften, CSS, JS) liegen in `lp/`. Das Skript `lp/site.js` liest alle Texte aus dem eingebetteten `#i18n`-Block.
