import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Subject, combineLatest, takeUntil } from 'rxjs';
import { FlightService } from '../../services/flight.service';
import { Flight } from '../../models/flight.model';
import * as L from 'leaflet';
import 'leaflet.markercluster';

const STATUS_COLORS: Record<string, string> = {
  active: '#39ff7a', delayed: '#ffb800', arrived: '#00d4ff',
  scheduled: '#a855f7', cancelled: '#ff4560'
};

// Mock weather zones: {lat, lng, radius(km), type, intensity}
const WEATHER_ZONES = [
  { lat: 51.5, lng: -0.1,  radius: 300, type: 'storm',   label: '⛈ Storm',  color: 'rgba(255,69,96,0.18)',  border: '#ff4560' },
  { lat: 35.0, lng: 135.0, radius: 400, type: 'fog',     label: '🌫 Fog',    color: 'rgba(168,85,247,0.15)', border: '#a855f7' },
  { lat: 25.0, lng: 55.0,  radius: 250, type: 'haze',    label: '🌤 Haze',   color: 'rgba(255,184,0,0.15)',  border: '#ffb800' },
  { lat: -20,  lng: 115.0, radius: 350, type: 'turbulence', label: '💨 Turb', color: 'rgba(0,212,255,0.12)',  border: '#00d4ff' },
  { lat: 50.0, lng: -30.0, radius: 300, type: 'clear',   label: '☀ Clear',  color: 'rgba(57,255,122,0.08)', border: '#39ff7a' },
];

@Component({
  selector: 'app-map',
  template: `
    <div class="map-wrapper">
      <div #mapContainer class="map-container"></div>

      <!-- Map toolbar -->
      <div class="map-toolbar">
        <button class="tool-btn" [class.active]="showWeather" (click)="toggleWeather()" title="Weather Overlay">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z"/>
          </svg>
          WX
        </button>
        <button class="tool-btn" [class.active]="clusterEnabled" (click)="toggleClustering()" title="Marker Clustering">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="12" cy="16" r="3"/>
          </svg>
          CLUST
        </button>
        <button class="tool-btn" (click)="resetView()" title="Reset map view">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
        </button>
      </div>

      <!-- Legend -->
      <div class="map-legend">
        <div class="legend-item" *ngFor="let s of statuses">
          <span class="legend-dot" [style.background]="getColor(s)"></span>
          <span class="legend-label">{{ s | titlecase }}</span>
        </div>
        <div *ngIf="showWeather" class="legend-divider"></div>
        <div *ngIf="showWeather" class="legend-wx-title">WEATHER</div>
        <ng-container *ngIf="showWeather">
          <div class="legend-item" *ngFor="let w of weatherZones">
            <span class="legend-dot" [style.background]="w.border"></span>
            <span class="legend-label">{{ w.label }}</span>
          </div>
        </ng-container>
      </div>

      <div class="flight-count-badge">{{ flightCount }} FLIGHTS</div>
    </div>
  `,
  styles: [`
    .map-wrapper { position: relative; height: 100%; width: 100%; }
    .map-container { height: 100%; width: 100%; }
    .map-toolbar {
      position: absolute; top: 10px; right: 10px; z-index: 1000;
      display: flex; flex-direction: column; gap: 4px;
    }
    .tool-btn {
      display: flex; align-items: center; gap: 5px;
      padding: 5px 9px; background: rgba(7,13,26,.9);
      border: 1px solid var(--border); border-radius: 4px;
      color: var(--text-secondary); font-family: var(--font-mono); font-size: 9px;
      letter-spacing: .1em; cursor: pointer; backdrop-filter: blur(8px);
      transition: all .15s; white-space: nowrap;
      &:hover { border-color: var(--border-bright); color: var(--text-primary); }
      &.active { border-color: var(--accent-cyan); color: var(--accent-cyan); background: rgba(0,255,204,.07); }
    }
    .map-legend {
      position: absolute; bottom: 30px; left: 12px; z-index: 1000;
      background: rgba(7,13,26,.9); border: 1px solid var(--border);
      border-radius: 6px; padding: 10px 14px;
      display: flex; flex-direction: column; gap: 5px;
      backdrop-filter: blur(8px); max-height: 280px; overflow-y: auto;
    }
    .legend-item { display: flex; align-items: center; gap: 7px; }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .legend-label { font-family: var(--font-mono); font-size: 10px; color: var(--text-secondary); letter-spacing: .1em; }
    .legend-divider { height: 1px; background: var(--border); margin: 3px 0; }
    .legend-wx-title { font-family: var(--font-mono); font-size: 8px; color: var(--text-muted); letter-spacing: .2em; }
    .flight-count-badge {
      position: absolute; top: 12px; left: 12px; z-index: 1000;
      background: rgba(7,13,26,.85); border: 1px solid var(--border-bright);
      border-radius: 4px; padding: 5px 12px;
      font-family: var(--font-mono); font-size: 11px;
      color: var(--accent-blue); letter-spacing: .15em;
      backdrop-filter: blur(8px);
    }

    /* Cluster styles */
    ::ng-deep .flight-cluster {
      background: rgba(0,212,255,.15) !important;
      border: 2px solid var(--accent-blue) !important;
      border-radius: 50% !important;
      color: var(--accent-blue) !important;
      font-family: var(--font-display) !important;
      font-size: 14px !important; font-weight: 700 !important;
      display: flex !important; align-items: center !important; justify-content: center !important;
      box-shadow: 0 0 14px rgba(0,212,255,.25) !important;
    }
    ::ng-deep .flight-cluster div { width: 100% !important; height: 100% !important; display: flex !important; align-items: center !important; justify-content: center !important; }
  `]
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef;

  private map!: L.Map;
  private markerLayer!: L.LayerGroup;
  private clusterGroup!: any; // MarkerClusterGroup
  private markers = new Map<string, L.Marker>();
  private routeLayers: L.Layer[] = [];
  private weatherLayers: L.Layer[] = [];
  private selectedId?: string;
  private destroy$ = new Subject<void>();

  flightCount = 0;
  statuses = ['active', 'delayed', 'arrived', 'scheduled', 'cancelled'];
  showWeather = false;
  clusterEnabled = false;
  weatherZones = WEATHER_ZONES;

  constructor(private flightService: FlightService) {}

  ngOnInit() {}

  ngAfterViewInit() {
    this.initMap();

    combineLatest([
      this.flightService.getFilteredFlights(),
      this.flightService.getSelectedFlight()
    ]).pipe(takeUntil(this.destroy$)).subscribe(([flights, selected]) => {
      this.flightCount = flights.length;
      this.updateMarkers(flights, selected?.id);
      if (selected) this.highlightFlight(selected, flights);
      else this.clearRoute();
    });
  }

  private initMap() {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [20, 10], zoom: 2.5, minZoom: 2, maxZoom: 12,
      zoomControl: false, attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© CartoDB', subdomains: 'abcd', maxZoom: 19
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.control.attribution({ position: 'bottomright', prefix: '' }).addTo(this.map);

    // Plain layer group (no clustering)
    this.markerLayer = L.layerGroup().addTo(this.map);

    // Cluster group (hidden by default)
    this.clusterGroup = (L as any).markerClusterGroup({
      iconCreateFunction: (cluster: any) => {
        const count = cluster.getChildCount();
        const size = count < 5 ? 34 : count < 10 ? 40 : 48;
        return L.divIcon({
          html: `<div>${count}</div>`,
          className: 'flight-cluster',
          iconSize: [size, size]
        });
      },
      maxClusterRadius: 60,
      disableClusteringAtZoom: 6,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      animate: true,
    });
  }

  toggleWeather() {
    this.showWeather = !this.showWeather;
    if (this.showWeather) this.drawWeather();
    else { this.weatherLayers.forEach(l => this.map.removeLayer(l)); this.weatherLayers = []; }
  }

  private drawWeather() {
    this.weatherLayers.forEach(l => this.map.removeLayer(l));
    this.weatherLayers = [];
    WEATHER_ZONES.forEach(zone => {
      const circle = L.circle([zone.lat, zone.lng], {
        radius: zone.radius * 1000,
        color: zone.border, weight: 1,
        fillColor: zone.color, fillOpacity: 0.6,
        dashArray: '4 3'
      }).bindPopup(`<div style="font-family:var(--font-mono);font-size:11px;color:var(--text-primary)"><b style="color:${zone.border}">${zone.label}</b><br>Radius: ${zone.radius}km</div>`, { className: '' })
        .addTo(this.map);
      this.weatherLayers.push(circle);
    });
  }

  toggleClustering() {
    this.clusterEnabled = !this.clusterEnabled;
    this.rebuildMarkers();
  }

  private rebuildMarkers() {
    // Remove everything
    this.markers.forEach(m => {
      this.markerLayer.removeLayer(m);
      this.clusterGroup.removeLayer(m);
    });
    if (this.clusterEnabled) {
      if (!this.map.hasLayer(this.clusterGroup)) this.map.addLayer(this.clusterGroup);
      if (this.map.hasLayer(this.markerLayer)) this.map.removeLayer(this.markerLayer);
    } else {
      if (this.map.hasLayer(this.clusterGroup)) this.map.removeLayer(this.clusterGroup);
      if (!this.map.hasLayer(this.markerLayer)) this.map.addLayer(this.markerLayer);
    }
    this.markers.forEach((marker, _id) => {
      if (this.clusterEnabled) this.clusterGroup.addLayer(marker);
      else this.markerLayer.addLayer(marker);
    });
  }

  private addMarkerToMap(marker: L.Marker) {
    if (this.clusterEnabled) this.clusterGroup.addLayer(marker);
    else this.markerLayer.addLayer(marker);
  }

  private removeMarkerFromMap(marker: L.Marker) {
    this.markerLayer.removeLayer(marker);
    this.clusterGroup.removeLayer(marker);
  }

  private createPlaneIcon(flight: Flight, isSelected: boolean): L.DivIcon {
    const color = STATUS_COLORS[flight.status] || '#00d4ff';
    const size = isSelected ? 28 : 22;
    const glow = isSelected
      ? `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 4px ${color})`
      : `drop-shadow(0 0 4px ${color})`;
    return L.divIcon({
      html: `
        <div style="transform:rotate(${flight.heading}deg);width:${size}px;height:${size}px;filter:${glow};transition:all .3s;">
          <svg viewBox="0 0 24 24" fill="${color}" width="${size}" height="${size}">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>
        <div style="position:absolute;top:${size+2}px;left:50%;transform:translateX(-50%);
          background:rgba(7,13,26,0.88);border:1px solid ${color}55;border-radius:3px;
          padding:1px 5px;white-space:nowrap;font-family:'Share Tech Mono',monospace;
          font-size:${isSelected ? 10 : 9}px;color:${color};letter-spacing:.04em;pointer-events:none;">
          ${flight.flightNumber}
        </div>`,
      iconSize: [size, size + 18],
      iconAnchor: [size / 2, size / 2],
      className: ''
    });
  }

  private updateMarkers(flights: Flight[], selectedId?: string) {
    const currentIds = new Set(flights.map(f => f.id));

    // Remove stale markers
    this.markers.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        this.removeMarkerFromMap(marker);
        this.markers.delete(id);
      }
    });

    flights.forEach(flight => {
      const isSelected = flight.id === selectedId;
      const icon = this.createPlaneIcon(flight, isSelected);

      if (this.markers.has(flight.id)) {
        const m = this.markers.get(flight.id)!;
        m.setLatLng([flight.currentLat, flight.currentLng]).setIcon(icon);
      } else {
        const marker = L.marker([flight.currentLat, flight.currentLng], { icon })
          .bindPopup(this.buildPopup(flight), { className: 'custom-popup', maxWidth: 220 })
          .on('click', () => this.flightService.selectFlight(flight));
        this.addMarkerToMap(marker);
        this.markers.set(flight.id, marker);
      }
    });
  }

  private buildPopup(f: Flight): string {
    const c = STATUS_COLORS[f.status];
    return `<div style="font-family:'Exo 2',sans-serif;color:#e8f4fd;min-width:180px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;border-bottom:1px solid #1e3a5f;padding-bottom:6px;">
        <span style="font-family:'Rajdhani',sans-serif;font-size:17px;font-weight:700;color:#00d4ff;letter-spacing:.08em;">${f.flightNumber}</span>
        <span style="color:${c};border:1px solid ${c}55;padding:2px 7px;border-radius:10px;font-size:10px;font-family:'Share Tech Mono',monospace;">${f.status.toUpperCase()}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px;">
        <div><div style="color:#3d6080;font-size:9px;font-family:'Share Tech Mono',monospace;">CALLSIGN</div><div>${f.callsign}</div></div>
        <div><div style="color:#3d6080;font-size:9px;font-family:'Share Tech Mono',monospace;">AIRCRAFT</div><div>${f.aircraftType}</div></div>
        <div><div style="color:#3d6080;font-size:9px;font-family:'Share Tech Mono',monospace;">FROM</div><div style="color:#00d4ff;">${f.origin.code}</div></div>
        <div><div style="color:#3d6080;font-size:9px;font-family:'Share Tech Mono',monospace;">TO</div><div style="color:#00d4ff;">${f.destination.code}</div></div>
      </div>
    </div>`;
  }

  private highlightFlight(flight: Flight, allFlights: Flight[]) {
    if (flight.id === this.selectedId) return;
    this.selectedId = flight.id;
    this.clearRoute();

    // Draw route polyline
    const route = L.polyline(
      [[flight.origin.lat, flight.origin.lng], [flight.currentLat, flight.currentLng], [flight.destination.lat, flight.destination.lng]],
      { color: STATUS_COLORS[flight.status] || '#00d4ff', weight: 2, opacity: .75, dashArray: '6 4' }
    ).addTo(this.map);
    this.routeLayers.push(route);

    // Origin airport marker
    const mkAirport = (code: string, lat: number, lng: number, isOrig: boolean) => {
      const col = isOrig ? '#39ff7a' : '#00d4ff';
      const icon = L.divIcon({
        html: `<div style="background:rgba(7,13,26,.92);border:1.5px solid ${col};border-radius:4px;padding:2px 7px;font-family:'Share Tech Mono',monospace;font-size:10px;color:${col};letter-spacing:.1em;white-space:nowrap;">${code}</div>`,
        className: '', iconAnchor: [20, 10]
      });
      return L.marker([lat, lng], { icon });
    };
    const orig = mkAirport(flight.origin.code, flight.origin.lat, flight.origin.lng, true).addTo(this.map);
    const dest = mkAirport(flight.destination.code, flight.destination.lat, flight.destination.lng, false).addTo(this.map);
    this.routeLayers.push(orig, dest);

    this.map.flyTo([flight.currentLat, flight.currentLng], 4, { duration: 1.5, easeLinearity: .5 });
    const marker = this.markers.get(flight.id);
    if (marker) setTimeout(() => marker.openPopup(), 1600);

    // Refresh icon on previously-selected marker
    allFlights.forEach(f => {
      const m = this.markers.get(f.id);
      if (m) m.setIcon(this.createPlaneIcon(f, f.id === flight.id));
    });
  }

  private clearRoute() {
    this.routeLayers.forEach(l => this.map.removeLayer(l));
    this.routeLayers = [];
    this.selectedId = undefined;
  }

  resetView() { this.map.flyTo([20, 10], 2.5, { duration: 1 }); }
  getColor(status: string) { return STATUS_COLORS[status] || '#00d4ff'; }

  ngOnDestroy() {
    this.destroy$.next(); this.destroy$.complete();
    if (this.map) this.map.remove();
  }
}
