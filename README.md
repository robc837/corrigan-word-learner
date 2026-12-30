# Corrigan Word Learner

1,000 uncommon words, each with a spoken pronunciation, a definition and an example.

The top folder is the installable app, served as it is by GitHub Pages. Everything it is made from is in `source/`:

- `site/` is the web version. `src/` holds the word lists and pronunciation corrections.
- `build.py` makes `site/words.json` from `src/`; `pack.py` packs the recordings; `build_pwa.py <address>` makes the app from `site/` and `art/`.

The voice was made with Kokoro (Apache 2.0). Fonts: Libre Caslon Condensed and Figtree (SIL Open Font License).
