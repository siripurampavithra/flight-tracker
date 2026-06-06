# SkyOps — Design Explanation

## Visual Direction: Dark Aviation Operations HUD

The dashboard is designed as a **military/commercial aviation operations center interface** — the kind of screen you'd see in an actual ATC or airline ops room. The aesthetic is deliberate: high information density, maximum contrast, zero decorative elements that don't earn their place.

### Color Language

The palette is rooted in **deep navy blacks** (`#070d1a`, `#0c1525`) with **cyan/teal accent lighting** (`#00d4ff`, `#00ffcc`). This mirrors real avionics displays — high-contrast screens optimized for low-light environments. Status colors are intentionally bright and saturated to be readable at a glance:

- **Green `#39ff7a`** → Active/airborne (all-clear signal)
- **Amber `#ffb800`** → Delayed (caution, not emergency)
- **Cyan `#00d4ff`** → Arrived (cool, resolved state)
- **Purple `#a855f7`** → Scheduled (neutral future state)
- **Red `#ff4560`** → Cancelled (alert)

### Typography

Three typefaces work together for distinct roles:

1. **Rajdhani** (Display) — Geometric, slightly condensed. Used for flight numbers, airport codes, KPI values. Its angular letterforms suit aviation data.
2. **Share Tech Mono** (Monospace) — Used for coordinates, altitudes, headings, timestamps. Monospace ensures numerical alignment and communicates "technical data feed."
3. **Exo 2** (Body) — Slightly futuristic but highly legible. Used for labels, names, descriptions.

### Layout Architecture

```
┌─────────────────────────────────────────────────────┐
│ HEADER (60px) — logo / radar animation / UTC clock  │
├─────────────────────────────────────────────────────┤
│ KPI BAR (70px) — 5 status cards with progress bars  │
├─────────────────────────────────────────────────────┤
│ FILTER BAR (46px) — search + 3 dropdowns + reset    │
├──────────┬────────────────────────────┬─────────────┤
│ FLIGHT   │                            │   FLIGHT    │
│ LIST     │      LEAFLET MAP           │   DETAILS   │
│ (240px)  │      (flex: 1)             │   (280px)   │
│          │                            │             │
└──────────┴────────────────────────────┴─────────────┘
```

The map occupies the largest viewport area — this is intentional. The primary task is spatial: where are flights, where are they going. All secondary panels (list, details, filters) are narrower supporting elements.

### Component Design

**KPI Cards** use a subtle bottom-bar progress indicator showing what percentage of total flights each status represents. The color matches the status, creating a consistent visual vocabulary.

**Map Markers** are custom SVG plane icons rotated to reflect heading. They glow in their status color using CSS `filter: drop-shadow`. The selected flight gets larger, brighter treatment. On click, the map animates (`flyTo`) to center on the flight.

**Route Visualization** uses a dashed polyline (color-matched to status) connecting origin → current position → destination. Airport labels appear as styled chips.

**Flight List** shows a miniature route progress bar for each flight — so you can scan the list and immediately see how far along each flight is without selecting it.

### UX Principles Applied

1. **Progressive Disclosure** — The list gives a compact overview; clicking reveals full details. No data overload upfront.
2. **Consistent Status Vocabulary** — Every place a status appears (map marker, list badge, details panel, KPI card) uses the same color, eliminating ambiguity.
3. **Spatial Anchoring** — Selecting a flight simultaneously updates the map (flyTo + route), list (highlight), and details panel. All three views stay in sync via a single `BehaviorSubject`.
4. **Search + Filter Composition** — Filters compose with AND logic and update reactively via `combineLatest`, so users can narrow down flights naturally.
5. **Accessibility** — Color is never the only differentiator; status badges also include text labels. Font sizes are readable (min 9px for mono labels, 13px for values). Focus states on all interactive elements.

### Responsive Strategy

On tablet (≤768px), the flight list panel is hidden (the map + details stack vertically). The map remains the hero at all breakpoints. On smaller screens, users interact primarily through the map markers and filter bar.
