import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { FlightService, PlaybackStatus } from '../../services/flight.service';

@Component({
  selector: 'app-playback',
  template: `
    <div class="playback-bar" *ngIf="status$ | async as status">
      <div class="pb-label">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        FLIGHT PLAYBACK
      </div>

      <div class="pb-controls">
        <button class="ctrl-btn" (click)="stop()" [class.active]="status.state === 'stopped'" title="Stop & Reset">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18"/></svg>
        </button>
        <button class="ctrl-btn play-btn" (click)="togglePlay(status)" [class.active]="status.state === 'playing'" title="Play / Pause">
          <svg *ngIf="status.state !== 'playing'" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <svg *ngIf="status.state === 'playing'" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </button>
      </div>

      <div class="pb-timeline">
        <input
          type="range" min="0" max="100" step="0.1"
          [value]="status.progress"
          (input)="onSeek($event)"
          class="timeline-slider"
          [class.playing]="status.state === 'playing'"
        />
        <div class="timeline-fill" [style.width.%]="status.progress"></div>
      </div>

      <span class="pb-pct">{{ status.progress | number:'1.0-0' }}%</span>

      <div class="speed-controls">
        <button
          *ngFor="let s of speeds"
          class="speed-btn"
          [class.active]="status.speed === s"
          (click)="setSpeed(s, status)">
          {{ s }}×
        </button>
      </div>

      <div class="pb-state" [class]="status.state">
        {{ status.state | uppercase }}
      </div>
    </div>
  `,
  styles: [`
    .playback-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 14px;
      background: var(--bg-secondary);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .pb-label {
      display: flex; align-items: center; gap: 5px;
      font-family: var(--font-mono); font-size: 9px;
      color: var(--text-muted); letter-spacing: .18em;
      white-space: nowrap;
    }
    .pb-controls { display: flex; align-items: center; gap: 4px; }
    .ctrl-btn {
      width: 26px; height: 26px; border-radius: 4px;
      background: var(--bg-card); border: 1px solid var(--border);
      color: var(--text-secondary); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all .15s;
      &:hover { border-color: var(--border-bright); color: var(--text-primary); }
      &.active { border-color: var(--accent-cyan); color: var(--accent-cyan); background: rgba(0,255,204,.08); }
    }
    .play-btn { width: 30px; height: 30px; }
    .pb-timeline {
      flex: 1; position: relative; height: 20px;
      display: flex; align-items: center;
    }
    .timeline-slider {
      width: 100%; height: 4px; -webkit-appearance: none;
      background: var(--border); border-radius: 2px; outline: none;
      cursor: pointer; position: relative; z-index: 2;
      &::-webkit-slider-thumb {
        -webkit-appearance: none; width: 12px; height: 12px;
        border-radius: 50%; background: var(--accent-cyan);
        border: 2px solid var(--bg-primary); cursor: pointer;
        box-shadow: 0 0 6px var(--accent-cyan);
      }
      &.playing::-webkit-slider-thumb { background: var(--accent-green); box-shadow: 0 0 6px var(--accent-green); }
    }
    .timeline-fill {
      position: absolute; left: 0; top: 50%; transform: translateY(-50%);
      height: 4px; background: linear-gradient(90deg, var(--accent-blue), var(--accent-cyan));
      border-radius: 2px; pointer-events: none; z-index: 1;
      transition: width .1s;
    }
    .pb-pct {
      font-family: var(--font-mono); font-size: 12px;
      color: var(--accent-cyan); min-width: 36px; text-align: right;
    }
    .speed-controls { display: flex; gap: 3px; }
    .speed-btn {
      padding: 3px 7px; border-radius: 3px;
      background: var(--bg-card); border: 1px solid var(--border);
      color: var(--text-muted); font-family: var(--font-mono); font-size: 10px;
      cursor: pointer; transition: all .15s;
      &:hover { border-color: var(--border-bright); color: var(--text-primary); }
      &.active { border-color: var(--accent-amber); color: var(--accent-amber); background: rgba(255,184,0,.08); }
    }
    .pb-state {
      font-family: var(--font-mono); font-size: 9px; letter-spacing: .15em;
      padding: 2px 7px; border-radius: 3px; white-space: nowrap;
      &.playing { color: var(--status-active); background: rgba(57,255,122,.08); border: 1px solid rgba(57,255,122,.2); }
      &.paused  { color: var(--accent-amber); background: rgba(255,184,0,.08); border: 1px solid rgba(255,184,0,.2); }
      &.stopped { color: var(--text-muted); background: var(--bg-card); border: 1px solid var(--border); }
    }
  `]
})
export class PlaybackComponent implements OnInit, OnDestroy {
  status$!: Observable<PlaybackStatus>;
  speeds = [1, 2, 5, 10];
  private destroy$ = new Subject<void>();

  constructor(private flightService: FlightService) {}

  ngOnInit() {
    this.status$ = this.flightService.getPlaybackStatus();
  }

  togglePlay(status: PlaybackStatus) {
    if (status.state === 'playing') this.flightService.pausePlayback();
    else this.flightService.startPlayback(status.speed);
  }

  stop() { this.flightService.stopPlayback(); }

  setSpeed(speed: number, status: PlaybackStatus) {
    if (status.state === 'playing') this.flightService.startPlayback(speed);
    else this.flightService.playbackStatus$.next({ ...status, speed });
  }

  onSeek(event: Event) {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.flightService.seekPlayback(val);
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }
}
