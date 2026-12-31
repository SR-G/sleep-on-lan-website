# Sleep-On-LAN website

Presentation site of [Sleep-On-LAN](https://github.com/SR-G/sleep-on-lan), its [companion](https://github.com/SR-G/sleep-on-lan-companion) and its [Home Assistant integration](https://github.com/SR-G/sleep-on-lan-homeassistant), published on <https://sr-g.github.io/sleep-on-lan-website/>.

Static site made with [Astro](https://astro.build/). Node 22.23.4 or later is needed.

```bash
npm install
npm run dev       # http://localhost:4321/sleep-on-lan-website/
npm run build     # checks, then creates dist/
npm run preview   # serves dist/
```

## Edit

| To change | File |
| --- | --- |
| Documentation pages | `src/pages/*.md` |
| Home page | `src/pages/index.astro` |
| Navigation, links to the repositories | `src/config.ts` |
| Address of the site | `astro.config.mjs` |
| Colors, sizes | `src/styles/global.css`, described in [DESIGN.md](DESIGN.md) |
| Screenshots | `src/assets/`, in light and dark versions, declared in `src/components/Figure.astro` |

The pages only summarize the READMEs of the three projects, which remain the reference. Between pages, use relative links (`../reference/#endpoints`).

## Publish

Once: in the GitHub repository, **Settings > Pages > Source: GitHub Actions**. Then each push to `master` publishes the site.
