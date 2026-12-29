# Suyash Chandra — Portfolio

A zero-scroll, device-responsive single-page portfolio and interactive resume designed with a clean warm-parchment architectural aesthetic (`#DAD4BB` / `#454138`) and an interactive bottom-margin medieval stickman comedy arena.

- **Prod:** https://suyashchandra.com (`main` branch)
- **Dev:** https://dev.suyashchandra.com (`dev` branch)

Auto-provisioned from `syshcndr/infra` via GitHub Actions + Dockge + Cloudflare Tunnel.

## Features

- **Zero-Scroll Responsive SPA (`100dvh`):** Fits cleanly across desktop, tablet, and mobile viewports with zero page scrolling.
- **5 Structured Resume Views:** `Summary`, `Experience` (Sapiens & IBM), `Projects` (filterable with detail modal), `Skills & Education` (Technical Skills, Education & Certifications), and `Contact` (direct links + one-click copy email).
- **Keyboard Navigation:** Use `←` / `→` to step between sections, `1`–`5` to jump directly, and `Esc` to close modals.
- **Interactive Medieval Comedy Arena (`arena.js`):** Articulated ink stickmen dueling along the footer border who pause, watch, and exchange deadpan conversations whenever random cameos pass by (war elephant chase, peaceful monk, angry goose chasing a knight, rolling cheese wheel, sideline bard, sneezing dragon, lost UFO, and fleeing passersby). Click or tap the arena to swap weapons and trigger a cameo.
- **Zero-Build Static Architecture:** Plain HTML, CSS, and ES modules served directly by `nginx:alpine`.

## Project Structure

```text
.
├── index.html      # Single-page shell & navigation layout
├── styles.css      # Responsive parchment architectural design system
├── app.js          # SPA view renderer, filters, modal & keyboard navigation
├── data.js         # Single source of truth for resume & portfolio content
├── arena.js        # 60 FPS canvas medieval stickman duel & comedy cameos
├── favicon.svg     # Vector monogram favicon
├── version.json    # Application semantic version metadata
├── nginx.conf      # Nginx config serving static assets & GET /api/version
└── Dockerfile      # Lightweight nginx:alpine container (bakes image version & git SHA)
```

## Version API

`GET /api/version` returns uncached JSON identifying the exact image version, Git commit SHA, branch, and UTC build timestamp baked into the running container:

```json
{
  "app": "portfolio",
  "version": "1.0.0",
  "commit": "950ab2c",
  "branch": "dev",
  "builtAt": "2026-12-29T12:45:00Z"
}
```

## Local Development

No build step or dependencies required — serve the directory with any static server:

```bash
npx serve .
```

Or run via Docker:

```bash
docker build -t portfolio .
docker run -p 8080:80 portfolio
```

## Customizing Content

Edit [`data.js`](./data.js) to update bio, experience, projects, skills, certifications, or contact links.
