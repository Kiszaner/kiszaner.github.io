# Game Nights Advent Calendar

A small, static 24-day games advent calendar built with HTML, CSS, JavaScript, and `games.json`.

The calendar uses remote cover artwork URLs from IGDB and one remote Unsplash image as the generic closed-door image. No image files are stored in the repository.

## Updating games

Edit `games.json` to change game titles, descriptions, cover URLs, IGDB links, colors, and tags. The calendar reads the first 24 entries in the `games` array.

## Local preview

From this directory, run:

```sh
python -m http.server 4173
```

Then open `http://localhost:4173`.

## GitHub Pages

GitHub Pages can serve this repository directly:

1. Push the files to the `main` branch.
2. Open **Settings → Pages** in the GitHub repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and the `/ (root)` folder.

In December 2026, doors are automatically unlocked according to the current date. Other dates display every door for preview purposes.