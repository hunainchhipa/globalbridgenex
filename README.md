# Global Connect

Website of the Global Bridgenex Tradevia Foundation, for globalbridgenex.org.

Plain HTML, CSS and JavaScript. There is no build step: what is in this repository is what gets served.

| Path | What it is |
|---|---|
| `index.html` | Home page |
| `concept/`, `governance/`, `roadmap/`, `summit/`, `programmes/`, `opportunities/` | One page each |
| `404.html` | Shown for unknown addresses |
| `css/style.css` | All styles |
| `js/site.js` | Mobile menu, home page arrow, "Current phase" tag |
| `js/globe.js` | 3D globe (three.js r128, loaded from cdnjs) |

The header and footer are repeated in every page, so change them in all eight HTML files.

## Preview

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
