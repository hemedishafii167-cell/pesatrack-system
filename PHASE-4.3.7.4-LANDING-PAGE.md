# Phase 4.3.7.4 – Public Landing Page & Slideshow

## Delivered
- Added a public PesaTrack landing page shown to unauthenticated visitors.
- Added a four-slide hero slideshow with automatic rotation every 5.5 seconds, previous/next controls, dots, and pause-on-hover.
- Added responsive navigation, feature overview, how-it-works section, CTA, and footer.
- Added product-style dashboard previews built from local HTML/CSS rather than remote stock imagery.
- Connected Get Started to registration and Sign In to the existing login page.
- Authenticated users continue directly to the existing financial workspace.

## Data and backend
- No backend changes.
- No database migration.
- No financial records or authentication logic changed.

## Installation
1. Extract the ZIP into a new folder.
2. Copy the existing `.env` file.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
5. Open the application in a private/incognito window to see the public landing page, or sign out.

Do not run `docker compose down -v`.
