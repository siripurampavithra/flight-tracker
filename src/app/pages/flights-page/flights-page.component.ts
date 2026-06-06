import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Flight } from '../../models/flight.model';
import { FlightService } from '../../services/flight.service';

@Component({
  selector: 'app-flights-page',
  template: `
    <div class="layout">
      <app-header></app-header>
      <app-dashboard></app-dashboard>
      <app-search-filter></app-search-filter>
      <app-playback></app-playback>

      <div class="main-area">
        <!-- Flight List Sidebar -->
        <div class="flight-list-panel">
          <div class="panel-title">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
              <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
            FLIGHT LIST
            <span class="list-count">{{ (flights$ | async)?.length }}</span>
          </div>
          <div class="flights-scroll">
            <div
              class="flight-row"
              *ngFor="let flight of flights$ | async"
              [class.selected]="(selectedFlight$ | async)?.id === flight.id"
              (click)="selectFlight(flight)">
              <div class="row-top">
                <span class="row-fn">{{ flight.flightNumber }}</span>
                <span class="status-badge {{ flight.status }}">{{ flight.status }}</span>
              </div>
              <div class="row-route">
                <span class="row-code">{{ flight.origin.code }}</span>
                <div class="row-line">
                  <div class="row-progress" [style.width.%]="flight.progress"></div>
                  <span class="row-plane">✈</span>
                </div>
                <span class="row-code">{{ flight.destination.code }}</span>
              </div>
              <div class="row-meta">
                <span>{{ flight.callsign }}</span>
                <span>{{ flight.aircraftType }}</span>
              </div>
            </div>
            <div *ngIf="(flights$ | async)?.length === 0" class="no-flights">
              <p>No flights match filters</p>
            </div>
          </div>
        </div>

        <!-- Map Area -->
        <div class="map-area">
          <app-map></app-map>
        </div>

        <!-- Details Panel -->
        <div class="details-area">
          <div class="panel-title">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            FLIGHT DETAILS
          </div>
          <app-flight-details></app-flight-details>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: var(--bg-primary);
    }
    .main-area {
      flex: 1;
      display: grid;
      grid-template-columns: 240px 1fr 280px;
      min-height: 0;
      overflow: hidden;
    }
    .flight-list-panel, .details-area {
      display: flex;
      flex-direction: column;
      background: var(--bg-panel);
      border-right: 1px solid var(--border);
      overflow: hidden;
    }
    .details-area { border-right: none; border-left: 1px solid var(--border); }
    .panel-title {
      display: flex; align-items: center; gap: 7px;
      padding: 10px 14px;
      font-family: var(--font-mono); font-size: 10px;
      color: var(--text-muted); letter-spacing: .2em;
      border-bottom: 1px solid var(--border);
      background: var(--bg-secondary);
      flex-shrink: 0;
    }
    .list-count {
      margin-left: auto;
      background: rgba(0,212,255,.1); color: var(--accent-blue);
      border: 1px solid rgba(0,212,255,.2); border-radius: 10px;
      padding: 1px 7px; font-size: 10px;
    }
    .flights-scroll { flex: 1; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 4px; }
    .flight-row {
      padding: 9px 10px; background: var(--bg-card);
      border: 1px solid var(--border); border-radius: 5px;
      cursor: pointer; transition: all .15s;
      &:hover { border-color: var(--border-bright); background: var(--bg-hover); }
      &.selected { border-color: var(--accent-blue); background: rgba(0,212,255,.07); box-shadow: 0 0 0 1px rgba(0,212,255,.15) inset; }
    }
    .row-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .row-fn { font-family: var(--font-display); font-size: 14px; font-weight: 700; color: var(--text-primary); letter-spacing: .05em; }
    .row-route { display: flex; align-items: center; gap: 6px; margin-bottom: 5px; }
    .row-code { font-family: var(--font-display); font-size: 13px; font-weight: 600; color: var(--accent-blue); }
    .row-line { flex: 1; position: relative; height: 3px; background: var(--border); border-radius: 2px; overflow: visible; }
    .row-progress { height: 100%; background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan)); border-radius: 2px; }
    .row-plane { position: absolute; top: 50%; right: -2px; transform: translateY(-50%); font-size: 9px; color: var(--accent-cyan); }
    .row-meta { display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 9px; color: var(--text-muted); }
    .map-area { position: relative; overflow: hidden; }
    .no-flights { padding: 20px; text-align: center; color: var(--text-muted); font-family: var(--font-mono); font-size: 11px; }

    @media (max-width: 1100px) {
      .main-area { grid-template-columns: 200px 1fr 240px; }
    }
    @media (max-width: 768px) {
      .main-area { grid-template-columns: 1fr; grid-template-rows: 1fr auto; }
      .flight-list-panel { display: none; }
      .details-area { max-height: 260px; border-left: none; border-top: 1px solid var(--border); }
    }
  `]
})
export class FlightsPageComponent implements OnInit {
  flights$!: Observable<Flight[]>;
  selectedFlight$!: Observable<Flight | null>;

  constructor(private flightService: FlightService) {}

  ngOnInit() {
    this.flights$ = this.flightService.getFilteredFlights();
    this.selectedFlight$ = this.flightService.getSelectedFlight();
  }

  selectFlight(flight: Flight) { this.flightService.selectFlight(flight); }
}
