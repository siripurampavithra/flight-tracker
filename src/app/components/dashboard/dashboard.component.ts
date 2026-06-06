import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { FlightService } from '../../services/flight.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard" *ngIf="kpis$ | async as kpis">
      <div class="kpi-card total">
        <div class="kpi-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpis.total }}</span>
          <span class="kpi-label">TOTAL FLIGHTS</span>
        </div>
        <div class="kpi-bar"><div class="kpi-fill" [style.width.%]="100"></div></div>
      </div>
      <div class="kpi-card active">
        <div class="kpi-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012.18 1h3a2 2 0 012 1.72"/>
            <polyline points="22 2 16 8 13 5"/>
          </svg>
        </div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpis.active }}</span>
          <span class="kpi-label">ACTIVE</span>
        </div>
        <div class="kpi-bar"><div class="kpi-fill" [style.width.%]="(kpis.active/kpis.total)*100"></div></div>
      </div>
      <div class="kpi-card delayed">
        <div class="kpi-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpis.delayed }}</span>
          <span class="kpi-label">DELAYED</span>
        </div>
        <div class="kpi-bar"><div class="kpi-fill" [style.width.%]="(kpis.delayed/kpis.total)*100"></div></div>
      </div>
      <div class="kpi-card arrived">
        <div class="kpi-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpis.arrived }}</span>
          <span class="kpi-label">ARRIVED</span>
        </div>
        <div class="kpi-bar"><div class="kpi-fill" [style.width.%]="(kpis.arrived/kpis.total)*100"></div></div>
      </div>
      <div class="kpi-card scheduled">
        <div class="kpi-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpis.scheduled }}</span>
          <span class="kpi-label">SCHEDULED</span>
        </div>
        <div class="kpi-bar"><div class="kpi-fill" [style.width.%]="(kpis.scheduled/kpis.total)*100"></div></div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border);
    }
    .kpi-card {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: var(--bg-card);
      border-radius: 6px;
      border: 1px solid var(--border);
      position: relative;
      overflow: hidden;
      transition: border-color 0.2s;

      &:hover { border-color: var(--border-bright); }
    }
    .kpi-icon {
      flex-shrink: 0;
      width: 36px; height: 36px;
      border-radius: 6px;
      display: flex; align-items: center; justify-content: center;
    }
    .total .kpi-icon { background: rgba(0,212,255,0.1); color: var(--accent-blue); }
    .active .kpi-icon { background: rgba(57,255,122,0.1); color: var(--status-active); }
    .delayed .kpi-icon { background: rgba(255,184,0,0.1); color: var(--status-delayed); }
    .arrived .kpi-icon { background: rgba(0,212,255,0.1); color: var(--status-arrived); }
    .scheduled .kpi-icon { background: rgba(168,85,247,0.1); color: var(--status-scheduled); }
    .kpi-data { flex: 1; }
    .kpi-value {
      display: block;
      font-family: var(--font-display);
      font-size: 24px;
      font-weight: 700;
      line-height: 1;
    }
    .total .kpi-value { color: var(--accent-blue); }
    .active .kpi-value { color: var(--status-active); }
    .delayed .kpi-value { color: var(--status-delayed); }
    .arrived .kpi-value { color: var(--status-arrived); }
    .scheduled .kpi-value { color: var(--status-scheduled); }
    .kpi-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 9px;
      color: var(--text-muted);
      letter-spacing: 0.15em;
      margin-top: 2px;
    }
    .kpi-bar {
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 2px;
      background: var(--border);
    }
    .kpi-fill {
      height: 100%;
      transition: width 1s ease;
    }
    .total .kpi-fill { background: var(--accent-blue); }
    .active .kpi-fill { background: var(--status-active); }
    .delayed .kpi-fill { background: var(--status-delayed); }
    .arrived .kpi-fill { background: var(--status-arrived); }
    .scheduled .kpi-fill { background: var(--status-scheduled); }
  `]
})
export class DashboardComponent implements OnInit {
  kpis$!: Observable<any>;
  constructor(private flightService: FlightService) {}
  ngOnInit() { this.kpis$ = this.flightService.getKPIs(); }
}
