# Netflix V2

A polished Netflix-style web app prototype built with HTML, CSS, and JavaScript.

## What this app is about

This project is a reusable landing and streaming interface inspired by Netflix. It includes a dashboard-style homepage, browsing experience, watchlist management, and social/friends-style sidebar.

## What happens in the app

- `index.html` shows the main Netflix dashboard with a hero banner, featured movie details, quick actions, a sidebar menu, notifications, and profile controls.
- `browse.html` lets users explore movie categories and search for titles.
- `watchlist.html` shows the user’s saved watchlist items and supports filtering/search within the watchlist.
- `friends.html` displays a friends/social view with a right-side friends panel and interactions.

## Key features

- Theme toggle between dark and light mode.
- Persistent theme preference and watchlist state using `localStorage`.
- Search input and UI controls for a streaming platform experience.
- Sidebar navigation with responsive mobile behavior.
- Notification dropdown and friend overlay panel.
- TMDB API integration in `script.js` to fetch movie data, details, trending titles, genres, and search results.

## Main files

- `index.html` — main dashboard layout and hero section.
- `browse.html` — browsing interface and movie discovery page.
- `watchlist.html` — saved movies/watchlist view.
- `friends.html` — friends and social view.
- `styles.css` — styling for the Netflix interface, responsive layout, and theme support.
- `script.js` — app logic, API calls, theme handling, sidebar toggles, watchlist persistence, and UI interactions.

## How to use

1. Open `index.html` in your browser.
2. Navigate between `Home`, `Browse`, `Watchlist`, and `Friends` using the sidebar.
3. Use the theme toggle button in the top bar to switch dark/light mode.
4. Search for movies using the search bar.
5. Add or remove titles from the watchlist and refresh the page to see persistence.

## Notes

- The app currently uses a hard-coded TMDB API bearer token in `script.js` for demonstration purposes.
- The interface is designed to be responsive and mimics modern streaming platform UI patterns.
- The project is ideal as a UI prototype or design showcase rather than a production streaming service.
