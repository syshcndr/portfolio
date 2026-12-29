# Suyash Chandra — Portfolio

A zero-scroll, device-responsive single-page portfolio and interactive resume designed with a warm archival parchment architectural aesthetic (`#DAD4BB` / `#454138`), an interactive bottom-margin medieval stickman comedy arena, and a full-screen **"Show me a real Fight!"** battle mode.

- **Prod:** https://suyashchandra.com (`main` branch)
- **Dev:** https://dev.suyashchandra.com (`dev` branch)

Auto-provisioned from `syshcndr/infra` via GitHub Actions + Dockge + Cloudflare Tunnel.

## Features

- **Zero-Scroll Responsive SPA (`100dvh`):** Fits cleanly across desktop, tablet, and mobile viewports with internal touch-scrolling when needed on compact screens.
- **4 Structured Resume Views + Persistent Contact Card:** `Summary` (3-column `Profile | Curriculum Vitae | Contact`), `Experience` (Sapiens & IBM), `Projects` (with detail modal), and `Skills & Education` (Technical Skills, Education & Certifications) — all paired with a persistent right-side `CONTACT` card featuring direct links and one-click email copy.
- **Keyboard Navigation:** Use `←` / `→` to step between sections, `1`–`4` to jump directly, and `Esc` to close modals or exit fight mode.
- **Interactive Medieval Comedy Arena (`arena.js`):** Articulated ink stickmen dueling along the footer border who pause, watch, and exchange deadpan conversations whenever random cameos pass by (war elephant chase, peaceful monk, angry goose chasing a knight, rolling cheese wheel, sideline bard, sneezing dragon, lost UFO, and fleeing passersby). Click or tap the arena to swap weapons and trigger a cameo.
- **Full-Screen "Show me a real Fight!" Mode (`epic-fight.js`):** Clears the resume UI into flying shards and launches a full-screen DBZ × Punisher tactical CQC battle with synthesized Web Audio SFX (`SFX: ON/OFF`), live `SITE INTEGRITY` & `HIT COMBO!` HUD, clickable lightning blasts, and `SPACE` Overdrive finishers.
- **Zero-Build Static Architecture:** Plain HTML, CSS, and ES modules served directly by `nginx:alpine`.

## Project Structure

```text
.
├── index.html      # Single-page shell & navigation layout
├── styles.css      # Responsive parchment architectural design system
├── app.js          # SPA view renderer, persistent Contact rail, modal & keyboard navigation
├── data.js         # Single source of truth for resume & portfolio content
├── arena.js        # 60 FPS canvas medieval stickman duel & comedy cameos
├── epic-fight.js   # Full-screen DBZ x Punisher CQC battle engine + Web Audio SFX
├── favicon.svg     # Vector monogram favicon
├── version.json    # Application semantic version metadata
├── nginx.conf      # Nginx config serving static assets, no-cache headers & GET /api/version
└── Dockerfile      # Lightweight nginx:alpine container (bakes /api/version & ?v=<SHA> cache-busting)
```

## Version API

`GET /api/version` returns uncached JSON identifying the exact image version, Git commit SHA, branch, and UTC build timestamp baked into the running container:

```json
{
  "app": "portfolio",
  "version": "1.0.0",
  "commit": "67680ab",
  "branch": "dev",
  "builtAt": "2026-12-29T20:21:50Z"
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

Edit [`data.js`](./data.js) to update profile details, bio, experience, projects, skills, certifications, or contact links.
