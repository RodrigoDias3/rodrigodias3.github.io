# Rodrigo Dias, portfolio

A static Next.js site. One line of springs simulates the water that runs through every page: the name lies under it in the hero, About is a length you swim sideways, and a water polo ball rides it down to a goal in the contact section. The ball can be picked up and thrown anywhere.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the static site to out/
npm run preview    # serves out/ at http://localhost:4173
npm run lint
npm run typecheck
```

## Change the content

All text lives in `src/content`. No component needs editing.

| File | What it holds |
| --- | --- |
| `site.ts` | Name, links, hero, about, beyond, contact, photographs |
| `projects.ts` | The case studies (the first six are the big ones on the home page) and the list of smaller projects |
| `journey.ts` | Jobs, studies and dates on the timeline |
| `tools.ts` | Tools, and where each one was used |

Photographs are in `public/img`, named `name-width.webp`. Colours, type sizes and spacing are variables at the top of `src/app/globals.css`.

## Publish it

1. In the repository settings, open Pages and set the source to GitHub Actions.
2. Push to `main`. `.github/workflows/deploy.yml` builds and publishes.

For your own domain, set it in the same Pages settings and run the workflow again. The address and base path are read from there.

## Credits

Mona Sans and Spline Sans Mono, SIL Open Font License. Map boundaries: CAOP, Direção-Geral do Território, CC BY 4.0.
