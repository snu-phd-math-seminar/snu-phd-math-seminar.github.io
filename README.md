# Kernel → Cokernel Circle

Website for the **Kernel → Cokernel Circle**, the PhD mathematics seminar series
at the Department of Mathematics, Shiv Nadar Institute of Eminence.

Live site: https://snu-phd-math-seminar.github.io

A static site served by GitHub Pages. There is no build step.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure, announcements, organizers, advisor |
| `data.json` | All talks (schedule, past lectures, gallery and upcoming card are generated from it) |
| `scripts/config.js` | `SEMINAR_CONFIG`: day, time and default hall |
| `scripts/main.js` | Entry point: loads `data.json` and renders the page |
| `scripts/templates.js`, `gallery.js`, `schedule.js`, `utils.js` | HTML templates, gallery and lightbox, schedule filters, helpers |
| `styles/main.css` | Styling |
| `geometry.html`, `geometry_data.json`, `scripts/geometry.js`, `styles/geometry.css` | Geometry Group seminars page |
| `assets/notes/`, `assets/abstracts/` | Talk notes and abstract PDFs |
| `images/` | Speaker photos (gallery) and `og-image.png` (link preview) |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` | Error page, search-engine files, disables Jekyll |

## Adding or editing a talk
1. Add or change an entry in `data.json` → `lectures` (order doesn't matter;
   the site sorts by date).
2. Put any files in `assets/abstracts/`, `assets/notes/` or `images/`, using the
   paths named in the entry.
3. Commit and push. The site updates within a minute or two.

```json
{
  "date": "2026-12-03",
  "title": "Talk title (LaTeX like \\(x^2\\) is supported)",
  "speaker": "Speaker Name",
  "location": "optional, defaults to the usual hall",
  "topic": "Algebra",
  "abstract_text": "Plain-text abstract (optional; <br> allowed)",
  "abstract": "assets/abstracts/name_abstract.pdf (optional)",
  "notes": "assets/notes/name_notes.pdf (optional)",
  "image": "images/name.jpg (optional)"
}
```
`topic` drives the schedule filter buttons, so it should contain one of the
keywords used in the filter bar in `index.html`.

## Announcements and organizers
Plain HTML in `index.html`. Give an announcement an expiry date and it
disappears automatically after that day:

```html
<div class="announcement-card" data-expires="2026-12-31">
```

The weekly day, time and default hall are set in `scripts/config.js`.

## Previewing locally
The page loads `data.json` with `fetch` and uses ES modules, so serve it over HTTP:

```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.
