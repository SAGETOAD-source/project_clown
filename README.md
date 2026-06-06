# Project Clown - Custom Chrome New Tab

`Project Clown` is a Chrome extension that replaces the default New Tab with a personal productivity dashboard.

It includes a live clock, weather, quick notes, focus timer, customizable wallpaper, organized bookmarks (tabs/groups/links), shortcuts, daily quotes, and a daily tech-byte widget.

## Features

- Custom New Tab override (Manifest V3)
- Live clock with 12/24-hour toggle and optional seconds
- Search bar (Google search or direct URL open)
- Quick launch shortcuts (add/remove)
- Focus timer with presets (25m, 15m, 5m)
- Quick note widget with local persistence
- Daily quote widget (anime or generic mode)
- Daily tech-byte educational widget
- Weather widget using Open-Meteo API
- Wallpaper picker with support for local uploaded wallpapers
- Bookmarks panel with:
  - Multiple tabs
  - Custom groups
  - Links with favicon + remove actions
- Settings panel for name, clock, quotes, weather location, and reset controls

## Tech Stack

- HTML + CSS + vanilla JavaScript
- Chrome Extension Manifest V3
- Browser `localStorage` for client-side data persistence
- Open-Meteo API for weather data

## Project Structure

- `manifest.json` - extension config and permissions
- `newtab.html` - New Tab UI and styles
- `Newtab.js` - core UI logic and feature behavior
- `content.js` - hides default Chrome New Tab footer/customization UI
- `content.css` - companion styles for content script

## Install and Run (Chrome)

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked**.
5. Select the project folder (`Project_clown`).
6. Open a new tab to see the custom page.

## How to Use Efficiently

- **Search fast:** type query/URL and press `Enter`.
- **Use AI shortcut:** click `AI` to send current query to Claude.
- **Stay focused:** start a timer and switch presets as needed.
- **Capture thoughts:** write in Quick Note; it auto-saves.
- **Organize links:** open Bookmarks panel -> create tabs -> create groups -> add links.
- **Personalize dashboard:** use wallpaper and settings panels.
- **Update weather:** set your city + coordinates in settings for accurate local weather.

## Data and Privacy

- All personalization data is stored locally in your browser (`localStorage`).
- No backend server is used by this project.
- Weather data is fetched from `https://api.open-meteo.com`.
- Built-in wallpaper images are loaded from Unsplash URLs.

## Troubleshooting

- **New Tab not replaced:** re-check that extension is enabled in `chrome://extensions/`.
- **Weather unavailable:** verify internet connection and weather coordinates in settings.
- **Changes not appearing:** click reload on the extension card, then open a new tab.

## Roadmap Ideas

- Import/export settings JSON
- Drag-and-drop shortcuts and bookmark ordering
- Optional dark/light theme presets
- Keyboard shortcuts for panel actions

## License

You can add your preferred license here (for example, MIT).
# project_clown
