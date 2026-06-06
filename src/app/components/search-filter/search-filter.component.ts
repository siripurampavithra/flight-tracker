import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FlightService } from '../../services/flight.service';
import { FlightStatus } from '../../models/flight.model';

@Component({
  selector: 'app-search-filter',
  template: `
    <div class="search-filter" [formGroup]="filterForm">
      <div class="search-box">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input type="text" formControlName="search" placeholder="Search callsign or flight..." class="search-input" />
        <button *ngIf="filterForm.value.search" class="clear-btn" (click)="clearSearch()">✕</button>
      </div>
      <select formControlName="status" class="filter-select">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="delayed">Delayed</option>
        <option value="arrived">Arrived</option>
        <option value="scheduled">Scheduled</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <select formControlName="origin" class="filter-select">
        <option value="">Origin Airport</option>
        <option *ngFor="let code of airports$ | async" [value]="code">{{ code }}</option>
      </select>
      <select formControlName="destination" class="filter-select">
        <option value="">Destination</option>
        <option *ngFor="let code of airports$ | async" [value]="code">{{ code }}</option>
      </select>
      <button class="reset-btn" (click)="resetFilters()">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
        </svg>
        RESET
      </button>
    </div>
  `,
  styles: [`
    .search-filter {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border);
    }
    .search-box {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 0 10px;
      transition: border-color 0.2s;
      &:focus-within { border-color: var(--accent-blue); box-shadow: 0 0 0 2px rgba(0,212,255,0.1); }
    }
    .search-icon { color: var(--text-muted); flex-shrink: 0; }
    .search-input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-family: var(--font-mono);
      font-size: 12px;
      padding: 8px 0;
      &::placeholder { color: var(--text-muted); }
    }
    .clear-btn {
      background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 0 2px;
      font-size: 11px;
      &:hover { color: var(--text-primary); }
    }
    .filter-select {
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 8px 10px;
      border-radius: 4px;
      outline: none;
      cursor: pointer;
      min-width: 120px;
      transition: border-color 0.2s;
      &:focus { border-color: var(--accent-blue); }
      option { background: var(--bg-card); }
    }
    .reset-btn {
      display: flex; align-items: center; gap: 5px;
      background: none;
      border: 1px solid var(--border);
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.1em;
      padding: 8px 12px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      &:hover { border-color: var(--accent-blue); color: var(--accent-blue); }
    }
  `]
})
export class SearchFilterComponent implements OnInit, OnDestroy {
  filterForm!: FormGroup;
  airports$: any;
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private flightService: FlightService) {}

  ngOnInit() {
    this.filterForm = this.fb.group({
      search: [''], status: [''], origin: [''], destination: ['']
    });
    this.airports$ = this.flightService.getAirports();
    this.filterForm.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      takeUntil(this.destroy$)
    ).subscribe(v => this.flightService.updateFilter(v));
  }

  clearSearch() { this.filterForm.patchValue({ search: '' }); }
  resetFilters() { this.filterForm.reset({ search: '', status: '', origin: '', destination: '' }); }
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }
}
