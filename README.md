# Game Nights Advent Calendar

A small, static 24-day games advent calendar built with HTML, CSS, JavaScript, and `games.json`.

Game covers can use remote URLs or image files stored in the repository. The generic closed-door image currently uses a remote Unsplash URL.

## Updating games

Edit `games.json` to change game titles, descriptions, cover paths, optional links, and colors. Each game can use an optional `url` property; when present, the popup displays **Ver enlace**. Existing `steam` values are still supported and display **Ver en Steam** when `url` is absent.

Description URLs beginning with `http://` or `https://` become clickable links that open in a new tab. Newlines in descriptions are preserved.

To use a local cover, place the image in the repository (for example, `assets/covers/game-name.jpg`) and set `cover` to that relative path. Remote cover URLs continue to work as before.

An extra secret door appears from December 24, 2026 onward (and in local debug mode). Configure its content with an optional top-level `secretGame` object in `games.json`:

```json
"secretGame": {
	"title": "Secret game title",
	"description": "The extra community surprise.",
	"cover": "assets/covers/secret-game.jpg",
	"url": "https://example.com/game",
	"color": "#f2b96b"
}
```

If `secretGame` is omitted, the extra door uses a generic surprise message and the closed-door image.

## Local preview

From this directory, run:

```sh
python -m http.server 4173
```

Then open `http://localhost:4173`.

To preview every game regardless of the current date, open `http://localhost:4173/?debug=1`. This override only works on localhost and is ignored on GitHub Pages.

## GitHub Pages

GitHub Pages can serve this repository directly:

1. Push the files to the `main` branch.
2. Open **Settings → Pages** in the GitHub repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and the `/ (root)` folder.

In December 2026, doors are automatically unlocked according to the current date. Other dates display every door for preview purposes.