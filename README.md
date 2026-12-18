# Soul — Music that hits your soul

A Spotify-inspired music player built as a frontend project with React, CSS, and the HTML5 Audio API.

## Features

- Responsive home, search, playlist, and library views
- Search tracks by title, artist, or album
- Play, pause, skip, seek, shuffle, and repeat controls
- Save and remove liked songs; favourites persist in browser `localStorage`
- Persistent now-playing bar with current track information
- Demo user profile

## Tech stack

- React and React Context API
- CSS with Grid, Flexbox, and media queries
- HTML5 `<audio>` API
- Vite development server and production build

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Notes

- Liked songs are stored locally in the current browser and are not synced between devices.
- Audio sample URLs require an internet connection.
