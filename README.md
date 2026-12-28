# abdu.online

I built this repository as the source of my portfolio, [abdu.online](https://abdu.online). It is a static site in English, Spanish and Arabic, made with Astro.

I keep the code public so you can see how I made the site. All rights are reserved. The code, text, portrait and CV may not be reused without permission.

## How I built the site

I generate the pages with Astro and TypeScript. English is at `/`, Spanish is under `/es/` and Arabic is under `/ar/`, where the whole layout runs from right to left. The pages and the CV download work without JavaScript. I add small scripts for the theme switch, the opening animation and the characters: the ones that form my portrait follow you down the page and become a figure for each section. I render the figures as text, without a 3D library. Changing language swaps the page in place, so the theme stays put.

I keep the facts in [`abdu-profile.md`](abdu-profile.md). The tests check the site against that file. I write the page text in `frontend/src/i18n/`, and the case studies in `frontend/src/content/cases/`.

I serve the built files from a private S3 bucket through CloudFront. DNS, email forwarding and the CV files stay on Cloudflare. I describe the AWS side in Terraform, in [`infra/`](infra/). GitHub Actions builds the site on every push to `master` and publishes it with short-lived credentials.

I recorded the main decisions in [`docs/adr/`](docs/adr/).

## Run it

I use Node.js 22.23.4 or later.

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
| `abdu-profile.md` | The Master Profile that I check the site's facts against |
| `frontend/src/data/` | Projects, links, the ASCII portrait and the map of Ecuador |
| `frontend/src/scripts/` | The figures (`figures.ts`), how the characters move (`cast.ts`) and how text appears (`print.ts`) |
| `frontend/src/i18n/` | All page text, in English, Spanish and Arabic |
| `frontend/src/content/cases/` | Case studies |
| `infra/` | How I host the site on AWS |
| `docs/adr/` | Why I made the main decisions |
| `GLOSSARY.md` | What the project's terms mean |
