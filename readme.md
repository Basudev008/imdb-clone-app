# IMDb Clone App

A responsive, dark-themed movie discovery app built with vanilla HTML, CSS, and JavaScript using the [OMDb API](https://www.omdbapi.com/).

**Live Demo:** https://imdb-clone-app8.netlify.app/

## Features

- **Movie Search**: Debounced live search with request cancellation, clear button, quick-pick suggestion chips, and skeleton loading states.
- **Movie Details**: Dedicated detail page with a blurred poster backdrop, IMDb & external rating cards, full synopsis, cast & crew credits, release metadata, and direct link to IMDb.
- **Favourites / Watchlist**: Save and remove movies from any page with `localStorage` persistence, toast notifications, and a live count badge in the navigation bar.
- **Responsive Design**: Dark cinema UI with `2:3` portrait poster grids, fallback poster artwork, and layouts tuned for desktop, tablet, and mobile screens.

## Project Structure

- `index.html` / `index.js` — Home & search experience
- `favourites.html` / `favourites.js` — Saved watchlist grid
- `movieInfo.html` / `movieInfo.js` — Movie details view
- `utils.js` — Shared API, storage, toast, escaping, and UI helpers
- `index.css` — Dark cinema design system and responsive styles

## Run Locally

Since the app uses ES modules (`type="module"`), serve it over HTTP rather than opening the HTML files directly:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
