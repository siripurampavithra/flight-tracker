import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Flight } from '../../models/flight.model';
import { FlightService } from '../../services/flight.service';

@Component({
  selector: 'app-flight-details',
  template: `
    <div class="details-panel" *ngIf="selectedFlight$ | async as flight; else noSelection">
      <div class="panel-header">
        <div class="flight-id">
          <span class="flight-number">{{ flight.flightNumber }}</span>
          <span class="callsign">{{ flight.callsign }}</span>
        </div>
        <div class="panel-actions">
          <span class="status-badge {{ flight.status }}">{{ flight.status }}</span>
          <button class="close-btn" (click)="clearSelection()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="route-visual">
        <div class="airport-box">
          <span class="airport-code">{{ flight.origin.code }}</span>
          <span class="airport-city">{{ flight.origin.city }}</span>
        </div>
        <div class="route-line">
          <div class="route-track">
            <div class="progress-fill" [style.width.%]="flight.progress"></div>
            <div class="plane-indicator" [style.left.%]="flight.progress">✈</div>
          </div>
          <span class="progress-pct">{{ flight.progress }}%</span>
        </div>
        <div class="airport-box">
          <span class="airport-code">{{ flight.destination.code }}</span>
          <span class="airport-city">{{ flight.destination.city }}</span>
        </div>
      </div>

      <div class="details-grid">
        <div class="detail-item">
          <span class="detail-label">AIRCRAFT</span>
          <span class="detail-value">{{ flight.aircraftType }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">ALTITUDE</span>
          <span class="detail-value mono">{{ flight.altitude | number }} ft</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">SPEED</span>
          <span class="detail-value mono">{{ flight.speed }} kts</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">HEADING</span>
          <span class="detail-value mono">{{ flight.heading }}°</span>
        </div>
        <div class="detail-item full">
          <span class="detail-label">DEPARTURE (EST)</span>
          <span class="detail-value mono">{{ flight.estimatedDeparture | date:'HH:mm, dd MMM yyyy' }}</span>
        </div>
        <div class="detail-item full">
          <span class="detail-label">ARRIVAL (EST)</span>
          <span class="detail-value mono">{{ flight.estimatedArrival | date:'HH:mm, dd MMM yyyy' }}</span>
        </div>
        <div class="detail-item full">
          <span class="detail-label">ORIGIN</span>
          <span class="detail-value">{{ flight.origin.name }}, {{ flight.origin.country }}</span>
        </div>
        <div class="detail-item full">
          <span class="detail-label">DESTINATION</span>
          <span class="detail-value">{{ flight.destination.name }}, {{ flight.destination.country }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">LAT</span>
          <span class="detail-value mono">{{ flight.currentLat | number:'1.4-4' }}°</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">LON</span>
          <span class="detail-value mono">{{ flight.currentLng | number:'1.4-4' }}°</span>
        </div>
      </div>
    </div>
    <ng-template #noSelection>
      <div class="no-selection">
        <div class="no-sel-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012.18 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.25a16 16 0 006.27 6.27l1.6-1.61a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
          </svg>
        </div>
        <p class="no-sel-text">SELECT A FLIGHT</p>
        <p class="no-sel-sub">Click a marker on the map<br>or a flight in the list</p>
      </div>
    </ng-template>
  `,
  styles: [`
    .details-panel { height: 100%; overflow-y: auto; }
    .panel-header {
      padding: 14px 16px 10px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky; top: 0;
      background: var(--bg-panel);
      z-index: 10;
    }
    .flight-id { display: flex; flex-direction: column; }
    .flight-number {
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 700;
      color: var(--accent-blue);
      letter-spacing: 0.1em;
    }
    .callsign {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 0.15em;
    }
    .panel-actions { display: flex; align-items: center; gap: 10px; }
    .close-btn {
      background: none; border: 1px solid var(--border); color: var(--text-muted);
      width: 28px; height: 28px; border-radius: 4px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      &:hover { border-color: var(--accent-red); color: var(--accent-red); }
    }
    .route-visual {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      background: var(--bg-card);
      margin: 10px 12px;
      border-radius: 6px;
      border: 1px solid var(--border);
    }
    .airport-box { text-align: center; flex-shrink: 0; }
    .airport-code {
      display: block;
      font-family: var(--font-display);
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: 0.1em;
    }
    .airport-city { font-family: var(--font-mono); font-size: 9px; color: var(--text-muted); }
    .route-line { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .route-track {
      width: 100%; height: 4px;
      background: var(--border);
      border-radius: 2px;
      position: relative;
    }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan)); border-radius: 2px; transition: width 0.5s; }
    .plane-indicator {
      position: absolute; top: 50%; transform: translateX(-50%) translateY(-50%);
      font-size: 12px; color: var(--accent-cyan);
      filter: drop-shadow(0 0 4px var(--accent-cyan));
      transition: left 0.5s;
    }
    .progress-pct { font-family: var(--font-mono); font-size: 10px; color: var(--text-muted); }
    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1px;
      padding: 0 12px 12px;
    }
    .detail-item {
      background: var(--bg-card);
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 4px;
      &.full { grid-column: 1 / -1; }
    }
    .detail-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 9px;
      color: var(--text-muted);
      letter-spacing: 0.2em;
      margin-bottom: 4px;
    }
    .detail-value {
      display: block;
      font-size: 13px;
      color: var(--text-primary);
      font-family: var(--font-body);
      &.mono { font-family: var(--font-mono); color: var(--accent-cyan); }
    }
    .no-selection {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      color: var(--text-muted);
    }
    .no-sel-icon { opacity: 0.3; }
    .no-sel-text { font-family: var(--font-display); font-size: 14px; letter-spacing: 0.2em; }
    .no-sel-sub { font-family: var(--font-mono); font-size: 11px; text-align: center; line-height: 1.6; opacity: 0.7; }
  `]
})
export class FlightDetailsComponent implements OnInit {
  selectedFlight$!: Observable<Flight | null>;
  constructor(private flightService: FlightService) {}
  ngOnInit() { this.selectedFlight$ = this.flightService.getSelectedFlight(); }
  clearSelection() { this.flightService.selectFlight(null); }
}
