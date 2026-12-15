# Moto Tracks Spain

A static, data-driven guide to Spanish supermoto tracks. The interface and track data are in Polish. No build step, package manager or backend is required.

## Project structure

```text
index.html       # Page shell and external dependencies
styles.css       # Electric Violet theme and responsive layout
app.js           # Application entry point and error handling
data.js          # YAML fetching and parsing
dom.js           # Shared DOM creation helper
render.js        # Track cards, status and outstanding questions
map.js           # Leaflet overview and Google Maps embeds
tabs.js          # Tab selection, keyboard navigation and URL history
tracks.yaml      # Track IDs and display order
albaida.yaml     # Albaida data
yepes.yaml       # Yepes data
fortuna.yaml     # Fortuna data
mir.yaml         # Mir data
README.md        # Documentation
```

## Architecture

```mermaid
flowchart TD
    A[app.js] --> D[data.js]
    A --> T[tabs.js]
    T --> R[render.js]
    T --> M[map.js]
    T --> H[dom.js]
    R --> M
    R --> H
    M --> H
    D --> Y[Track YAML files]
```

Arrows indicate module dependencies or data access. GitHub renders this diagram directly in the README.

- **app.js** loads the tracks and initializes navigation; it handles startup failures.
- **data.js** loads the manifest and track files in parallel, bypassing cached YAML responses.
- **dom.js** creates DOM elements with optional text and CSS classes.
- **render.js** renders the shared track layout, including all six categories and outstanding questions.
- **map.js** lazily initializes the Leaflet overview, highlights the active track and builds the individual Google Maps embed and link.
- **tabs.js** coordinates rendering and maps, handles keyboard navigation and synchronizes the selected track with `?tor=mir` and browser history.

## Editing track information

Edit the corresponding YAML file in the repository root. Add a new track by copying an existing YAML file and adding its ID to `tracks.yaml`.

Use `brak: true` for muted missing-information text and `wyroznienie: true` for emphasis. Empty information lists display a fallback message. Camper prices are numeric; other prices and totals are maintained as text.

The `lokalizacja` section contains the address, Google Maps search query and approximate latitude/longitude for the overview. Coordinates are not verified entrance locations.

## Local development

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. ES modules and YAML fetching require HTTP rather than opening the HTML file directly.

## Deployment

Upload all files to the repository root. In GitHub, select **Settings → Pages → Deploy from a branch → main / root**. No build is required.

## External dependencies

- js-yaml 4.1.0, loaded from jsDelivr.
- Leaflet 1.9.4 and OpenStreetMap tiles for the overview.
- Google Maps for individual track maps and external links.

Internet access is required for these services. No API key is required by the current implementation.
