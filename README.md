# abdu.online

The source of my portfolio: a static site in English and Spanish, built with Astro.

This code is public so you can see how the site is made. It is not open source: all rights are reserved, and the code, text, portrait and CV may not be reused without permission.

## Run it

Requires Node.js 22.23.4 or later.

```bash
cd frontend
npm install
npm run dev            # local site at http://localhost:4321
npm run build          # type-check and build to frontend/dist
npm test               # check facts, links and translations (build first)
npm run check:launch   # list what is still missing before going live
```

## Where things are

| Path | What it holds |
|---|---|
| `abdu-profile.md` | The Master Profile that the site's facts are checked against |
| `frontend/src/data/` | Projects, links and the ASCII portrait |
| `frontend/src/i18n/` | All page text, in English and Spanish |
| `frontend/src/content/cases/` | Case studies |
| `infra/` | AWS hosting in Terraform, and the steps to go live |
| `docs/adr/` | Why the main decisions were made |
| `GLOSSARY.md` | What the project's terms mean |
