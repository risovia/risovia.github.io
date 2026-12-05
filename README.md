# Risovia

Sito pubblico bilingue del progetto Risovia. La demo dell'assistente è su Telegram. Il codice del sito si trova in questo repository.

## Sviluppo

Il sito usa Jekyll 4.3 e riprende la struttura di [Helmsman Trading](https://github.com/HelmsmanTrading/HelmsmanTrading.github.io), con layout predefinito, navigazione e footer in include, e le pagine in `it/` ed `en/`. Il layout usa lo stesso caricamento Tailwind di Helmsman per le classi di utilità, con il foglio di stile Risovia per colori, caratteri e componenti. La build GitHub Actions segue il flusso di [Telario](https://github.com/telario/telario.github.io).

```sh
bundle install
bundle exec jekyll serve --strict_front_matter
```

In alternativa, `docker compose up --build` espone l'anteprima locale su http://127.0.0.1:4000.

Per le pagine tradotte, impostare `alt` su entrambe le versioni con il permalink reciproco. L'include `_includes/seo.html` genera titolo e metadati per il layout. Controllare l'output con:

```sh
JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter
python3 scripts/check-site.py
```

GitHub Pages pubblica da GitHub Actions sul branch `main`.
