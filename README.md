# Never-Ending Snake

A small, responsive Snake game built with plain HTML, CSS, and JavaScript.

## Features
- Endless gameplay: walls wrap around and self-collision is disabled.
- Keyboard controls: arrow keys or WASD.
- Mobile swipe controls.
- Pause/resume with Space.
- Restart with R.
- Best score saved in local storage.
- No build tools, dependencies, or backend.

## Run locally
Open `index.html` in a browser.

## Deploy to Cloudflare Pages
This repository is ready for Cloudflare Pages Git integration.

- Framework preset: **None**
- Production branch: `main`
- Build command: leave blank (or use `exit 0`)
- Build output directory: `/` (repository root)
- Root directory: `/`

Connect the GitHub repository in Cloudflare Dashboard → Workers & Pages → Create application → Pages → Import an existing Git repository. Cloudflare will deploy on each push to the production branch.

See the [Cloudflare Pages static HTML guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/).
