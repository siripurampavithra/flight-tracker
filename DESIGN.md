# SkyOps — Design Explanation

## Visual Direction: Dark Aviation Operations HUD

The dashboard is designed as a **military/commercial aviation operations center interface** — the kind of screen you'd see in an actual ATC or airline ops room. The aesthetic is deliberate: high information density, maximum contrast, zero decorative elements that don't earn their place.

![Main Dashboard](./screenshots/01_main_dashboard.png)

---

## Color Language

The palette is rooted in **deep navy blacks** (`#070d1a`, `#0c1525`) with **cyan/teal accent lighting** (`#00d4ff`, `#00ffcc`). This mirrors real avionics displays — high-contrast screens optimised for low-light environments. Status colors are intentionally bright and saturated to be readable at a glance:

| Status | Color | Meaning |
|---|---|---|
| Active | `#39ff7a` (green) | Airborne, on schedule — all-clear signal |
| Delayed | `#ffb800` (amber) | Caution, not emergency |
| Arrived | `#00d4ff` (cyan) | Cool resolved state |
| Scheduled | `#a855f7` (purple) | Neutral future state |
| Cancelled | `#ff4560` (red) | Alert state |

The same color token appears **everywhere that status is shown** — map marker glow, list badge, KPI card value, and details panel — creating one unified vocabulary with zero ambiguity.

---

## Typography

Three typefaces work together for distinct roles:

- **Rajdhani** (Display) — Geometric, slightly condensed. Used for flight numbers, airport codes, KPI values. Angular letterforms suit aviation data.
- **Share Tech Mono** (Monospace) — Used for coordinates, altitudes, headings, timestamps, labels. Monospace ensures numerical alignment and communicates "technical data feed."
- **Exo 2** (Body) — Slightly futuristic but highly legible. Used for names, descriptions, and prose content.

---

## Layout Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  HEADER (60px) — logo · radar animation · UTC live clock     │
├──────────────────────────────────────────────────────────────┤
│  KPI BAR (68px) — 5 status cards with proportional bars      │
├──────────────────────────────────────────────────────────────┤
│  FILTER BAR (40px) — search + 3 dropdowns (Reactive Forms)   │
├──────────────────────────────────────────────────────────────┤
│  PLAYBACK (36px) — ▶ ❚❚ ■ · timeline scrubber · 1×2×5×10×   │
├────────────┬─────────────────────────────┬───────────────────┤
│  FLIGHT    │                             │   FLIGHT          │
│  LIST      │      LEAFLET MAP            │   DETAILS         │
│  (242px)   │      (flex: 1)              │   (290px)         │
│            │      CartoDB Dark tiles     │                   │
└────────────┴─────────────────────────────┴───────────────────┘
```

The map occupies the largest area — the primary task is spatial. All secondary panels (list, details, filters, playback) are narrower supporting elements.

---

## Component Design

### KPI Cards
Five cards display Total, Active, Delayed, Arrived, and Scheduled counts. Each card has a proportional bottom-bar progress indicator showing what fraction of total flights that status represents. Color matches status across the entire UI.

### Interactive Leaflet Map
- **Custom SVG plane icons** rotated to each flight's heading, glowing in their status color using CSS `filter: drop-shadow`
- Selected flight gets larger, brighter treatment (28px vs 22px)
- **Route polyline** appears on selection: dashed, color-coded, connecting origin → current position → destination
- **Airport chip markers** (origin in green, destination in blue) anchor the endpoints
- `map.flyTo()` with 1.5s ease animation centers on selected flight
- **CartoDB Dark** tile theme preserves the HUD aesthetic

### Marker Clustering (Bonus)
A `CLUST` toolbar button toggles `leaflet.markercluster`. Clusters are styled with custom `DivIcon` using the dark palette. Auto-disables at zoom 6+ so individual planes remain visible during inspection.

![Clustering](./screenshots/04_clustering.png)

### Weather Overlay (Bonus)
A `WX` toolbar button renders five `L.circle` zones with semi-transparent fills and dashed borders. Each zone is labelled (Storm, Fog, Haze, Turbulence, Clear) and shows a popup on click. The map legend updates dynamically when weather is active.

![Weather Overlay](./screenshots/03_weather_overlay.png)

### Flight Animation / Playback (Bonus)
The `PlaybackComponent` provides a persistent control bar between the filters and map:
- **Play/Pause/Stop** buttons
- **Timeline scrubber** (full-width range input) with a glowing thumb
- **Speed multipliers**: 1× / 2× / 5× / 10×
- **State badge**: PLAYING (green) / PAUSED (amber) / STOPPED (gray)

The `FlightService` drives playback via an `interval(100ms)` observable. Each tick advances the global timeline by `speed × 0.25%` and interpolates all active flights' `currentLat`/`currentLng` between their base position and destination using linear interpolation. Stopped state restores all flights to base positions from a stored `baseFlights` snapshot.

![Playback](./screenshots/02_playback_active.png)

---

## UX Principles Applied

1. **Progressive Disclosure** — The list gives a compact overview (flight number, route mini-bar, status badge). Clicking reveals the full details panel. No data overload upfront.

2. **Consistent Status Vocabulary** — Every occurrence of a status uses the same color: map marker glow, list badge, details panel badge, KPI card value, KPI progress bar.

3. **Spatial Anchoring** — Selecting a flight simultaneously updates three surfaces (map flyTo + route, list highlight, details panel) via a single `BehaviorSubject`. No state synchronization bugs.

4. **Composable Filters** — Search, status, origin, and destination filters compose with AND logic via `combineLatest`. Reactive Forms with `debounceTime(300ms)` prevent excessive emissions.

5. **Accessibility** — Color is never the sole differentiator; status badges also carry text labels. Focus states on all interactive elements. Minimum font size 9px (monospace labels), 13px for values. ARIA roles on map controls.

---

## Architecture Decisions

| Decision | Rationale |
|---|---|
| `BehaviorSubject` over NgRx | 20-flight dataset doesn't justify NgRx overhead; service-level state is sufficient and testable |
| Direct Leaflet API (no wrapper) | `@asymmetrik/ngx-leaflet` introduces lag on marker updates; direct API gives full control over DivIcon, flyTo, cluster groups |
| `combineLatest([flights$, filter$])` | Filter changes and flight position updates both trigger a single unified re-render of the filtered list |
| `interval(100ms)` playback engine | 10fps update rate is smooth for map position animation without CPU overhead |
| Permanent dark theme | Aviation ops centers are always dark; toggle adds complexity without real use case for this domain |

---

## Responsive Design

| Breakpoint | Behaviour |
|---|---|
| > 1100px | Full 3-column layout (list 240px · map flex · details 280px) |
| 768px–1100px | Columns narrow (200px · flex · 240px) |
| < 768px | List hidden; map takes full width; details panel stacks below (max 260px) |
