# ✈ SkyOps — Flight Tracking & Operations Dashboard

A modern Angular 16+ flight operations dashboard with real-time Leaflet map, playback, clustering, and weather overlays.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
ng serve
# → http://localhost:4200

# Production build
ng build --configuration=production

# Unit tests
ng test
```

**Prerequisites**: Node.js 16+, Angular CLI 16+
```bash
npm install -g @angular/cli@16
```

---

## 📁 Project Structure

```
src/app/
├── components/
│   ├── header/           # Top bar — logo, radar animation, live UTC clock
│   ├── dashboard/        # KPI cards (Total / Active / Delayed / Arrived / Scheduled)
│   ├── map/              # Leaflet map — markers, clustering, weather, routes
│   ├── playback/         # Playback/animation controls — play, pause, seek, speed
│   ├── flight-details/   # Selected flight info panel
│   └── search-filter/    # Reactive Forms search + 3 dropdown filters
├── models/
│   └── flight.model.ts   # Flight, Airport, FlightFilter interfaces + FlightStatus type
├── pages/
│   └── flights-page/     # Main layout composing all components
└── services/
    └── flight.service.ts # BehaviorSubject state, filtering, KPIs, playback engine
```

---

## 🎛 Features

| Feature | Status | Notes |
|---|---|---|
| Leaflet map (CartoDB Dark tiles) | ✅ | |
| 20 mock international flights | ✅ | Real-world routes |
| Custom SVG plane markers (color + heading) | ✅ | Rotated to flight heading |
| Flight route polyline on selection | ✅ | Dashed, color-coded |
| Origin / destination airport markers | ✅ | Appear on selection |
| Map flyTo animation on select | ✅ | 1.5s ease |
| Flight details panel | ✅ | All fields including altitude, speed, heading |
| KPI dashboard cards | ✅ | With proportional progress bars |
| Search by callsign / flight number | ✅ | Debounced Reactive Form |
| Filter by status, origin, destination | ✅ | Composable AND filters |
| **Flight animation / playback** | ✅ | Play/pause/stop/seek + 1×/2×/5×/10× speed |
| **Dark mode** | ✅ | Permanent dark HUD theme |
| **Marker clustering** | ✅ | Toggle button; leaflet.markercluster |
| **Weather overlays** | ✅ | 5 mock zones: storm, fog, haze, turbulence, clear |
| **Unit tests** | ✅ | FlightService + Dashboard + SearchFilter + Playback specs |
| Responsive layout | ✅ | Desktop + tablet (768px breakpoint) |

---

## 🧪 Unit Tests

Tests cover the following:

**FlightService** (`flight.service.spec.ts`) — 15 specs:
- Returns 20 mock flights
- Select / deselect flight
- Filter by status, callsign, origin airport
- KPI calculations
- Unique sorted airport codes
- Playback: initial state, start, pause, stop, seek, position interpolation, reset

**DashboardComponent** — renders KPI values, calls service

**SearchFilterComponent** — form controls, debounced updateFilter, clearSearch, resetFilters

**PlaybackComponent** — togglePlay, stop, seek, speed options

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#070d1a` → `#0f1c30` |
| Accent blue | `#00d4ff` |
| Active green | `#39ff7a` |
| Delayed amber | `#ffb800` |
| Display font | Rajdhani |
| Mono font | Share Tech Mono |
| Body font | Exo 2 |

---

## 🗺 Mock Data — 20 flights

AI-202 DEL→BOM · EK-524 DXB→LHR · QF-1 SYD→DXB · AA-100 JFK→LHR · LH-400 FRA→JFK  
SQ-317 SIN→SYD · BA-295 LHR→DXB · UA-901 LAX→NRT · AF-447 CDG→GRU · CX-841 HKG→LHR  
TK-001 IST→JFK · MH-370 KUL→NRT · DL-199 ATL→CDG · NH-006 NRT→LAX · KL-601 AMS→ICN  
QR-007 DOH→SYD · EY-464 AUH→BOM · SV-35 RUH→JFK · ET-508 ADD→DEL · AY-006 HEL→HKG

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `@angular/core` ^16 | Framework |
| `leaflet` ^1.9 | Map |
| `leaflet.markercluster` | Marker clustering |
| `rxjs` ~7.8 | Reactive streams |
