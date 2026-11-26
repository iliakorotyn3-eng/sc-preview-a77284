# Studio Concept — private 3D website demo

Demo for development only. "Studio Concept" is a temporary brand;
all projects, copy and client references are fictional placeholders.
The preview is an unlisted GitHub Pages site (not indexed: `noindex` meta tag and `robots.txt`).

## Run locally

Requires Python 3 (no Node, no build step).

```
python serve.py
```

Open http://localhost:5174. The server binds to 127.0.0.1 and sends `X-Robots-Tag: noindex`.
Any static host works too: upload the folder as is. Routing uses the URL hash (`#/work`),
so no server rewrites are needed.

## Pages

| Route | View |
| --- | --- |
| `#/` | Home: 3D hero, studio intro, sectors, selected work, services, process, materials, clients, enquiry |
| `#/work` | Filterable gallery (`?type=` sculpture · installation · interactive · landscape, `?sector=` hospitality · corporate · public) |
| `#/work/<slug>` | Reusable project detail layout (6 sample projects) |
| `#/services` | 14 services in four chapters |
| `#/about` | Studio statement, principles, disciplines |
| `#/process` | Six-step scroll timeline |
| `#/contact` | Enquiry form (demo only, nothing is sent or stored) |

## Structure

```
index.html        page shell: header, menu, footer, page-transition curtain
css/style.css     all styles; colour and type tokens at the top (:root)
js/data.js        ALL content: projects, services, process, materials, copy
js/views.js       HTML templates for each page
js/app.js         router, page transitions, scroll/pointer interactions, filters, form
js/hero.js        Three.js hero: procedural bronze ribbon sculpture in a virtual gallery
vendor/three/     Three.js r170 (MIT) + RoomEnvironment
fonts/            Instrument Serif, Inter Tight (woff2)
img/              placeholder photography, two widths per image (<name>-<width>.webp)
```

To change content edit `js/data.js`. To swap an image, put `<name>-<w1>.webp` and
`<name>-<w2>.webp` in `img/` (widths: project covers 900/1800, materials 500/1000,
everything else 800/1400) and reference `<name>` in `data.js`.

## Quality notes

- The 3D hero loads on demand, renders only while visible, lowers resolution and
  geometry on phones, and falls back to a still photo if WebGL is unavailable.
- `prefers-reduced-motion`: no auto-rotation, parallax, curtain or scroll effects; content is shown immediately.
- Images are lazy-loaded WebP with `srcset`; no third-party requests at runtime.

## Asset licences

| Asset | Licence |
| --- | --- |
| Three.js | MIT (`vendor/three/LICENSE`) |
| Instrument Serif, Inter Tight | SIL Open Font License 1.1 (Google Fonts) |
| Hero sculpture | Original, generated in code (`js/hero.js`) |
| Photography | Unsplash License (free commercial use, no attribution required). Placeholders only; source files listed in `img/sources.json` (`https://images.unsplash.com/photo-<id>`) |
| Logo marks | Original generic placeholders (inline SVG) |

Placeholder photos may show existing artworks by third parties; they stand in for
the client's own approved imagery and must be replaced before any public launch.
