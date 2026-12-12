# brussd

Personal portfolio of Ebberussd Bansuan. Plain HTML, CSS and JavaScript, with no build step. The only outside pieces are Google Fonts and a local copy of Lenis.

## Files

| Path | What it is |
|---|---|
| `index.html` | Home |
| `workflows.html` | GoHighLevel workflows |
| `websites.html` | Client work and concept designs |
| `styles.css` | Shared styles |
| `main.js` | Lead tier buttons, `ask://` search, full-size viewer |
| `effects.js` | Optional effects: smooth scroll, section markers, scroll reveals, dot spotlight. Remove its script tag to turn them all off |
| `assets/` | Images and favicon |
| `assets/land/` | Six optimised photos shown in the "Learn more about brussd" chat (originals stay in `land acquisition images/`, which is git-ignored) |
| `assets/vendor/` | Lenis 1.3.30 (MIT licence), used for smooth scroll |

## Run it locally

From this folder:

```
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

## Editing

- **Search results:** the `SEARCH_INDEX` list near the top of `main.js`.
- **"Learn more about brussd" chat:** the `ANSWERS` list in `main.js`. Every answer is pre-written from `knowledge base.md`, so there is no server or API. Edit the text there, and keep to the bot rules in that file (no prices, no results promises, never name the advisory firm).
- **Cards:** edit the HTML. The viewer reads each card's `data-title`, `data-blurb` and image.
- **Images:** when you swap one, update its `width`, `height` and `alt`.
- **Section markers:** one per element with a `data-section="Name"` attribute.

## Before deploying
1. Done: the canonical, Open Graph and JSON-LD URLs use `https://www.brussd.com`. Update them if the domain ever changes.
1. Replace `https://YOUR-DOMAIN.example` in all three HTML files with the real address, with no trailing slash. It appears in the canonical tag, the Open Graph tags and the home page JSON-LD.
2. Replace the `href="#"` walkthrough link in `index.html`: project 01 "Watch the walkthrough".

## Deploying

Deploy from the Git repository, not by uploading this folder. The local copy also holds original source files that `.gitignore` keeps out of Git, and a folder upload would publish them.

**GitHub Pages:** push to GitHub, then go to Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`. A project site is served from `https://USERNAME.github.io/REPO`, so use that as the address in step 1.

**Vercel:** Add New → Project, import the repository, choose the framework preset "Other", and leave the build command and output directory empty.

**Netlify:** Add new site → Import an existing project, pick the repository, leave the build command empty and set the publish directory to `.`.
