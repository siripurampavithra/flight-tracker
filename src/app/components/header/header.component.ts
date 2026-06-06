import { Component, OnInit } from '@angular/core';
import { Observable, interval, map } from 'rxjs';

@Component({
  selector: 'app-header',
  template: `
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 2L26 14L14 26L2 14L14 2Z" stroke="#00d4ff" stroke-width="1.5" fill="none"/>
            <path d="M14 7L21 14L14 21L7 14L14 7Z" fill="rgba(0,212,255,0.15)" stroke="#00d4ff" stroke-width="1"/>
            <circle cx="14" cy="14" r="3" fill="#00d4ff"/>
          </svg>
          <div class="logo-text">
            <span class="logo-main">SKYOPS</span>
            <span class="logo-sub">FLIGHT OPERATIONS CENTER</span>
          </div>
        </div>
      </div>
      <div class="header-center">
        <div class="radar-animation">
          <div class="radar-ring r1"></div>
          <div class="radar-ring r2"></div>
          <div class="radar-ring r3"></div>
          <div class="radar-sweep"></div>
          <div class="radar-dot"></div>
        </div>
        <div class="header-title">
          <span class="title-main">GLOBAL FLIGHT TRACKER</span>
          <span class="title-sub">REAL-TIME OPERATIONS DASHBOARD</span>
        </div>
      </div>
      <div class="header-right">
        <div class="time-block">
          <span class="time-label">UTC</span>
          <span class="time-value">{{ utcTime$ | async }}</span>
        </div>
        <div class="status-indicator">
          <span class="dot"></span>
          <span class="status-text">LIVE</span>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 60px;
      padding: 0 20px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border);
      position: relative;
      z-index: 100;

      &::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--accent-blue), var(--accent-cyan), transparent);
      }
    }
    .header-left { display: flex; align-items: center; }
    .logo { display: flex; align-items: center; gap: 12px; }
    .logo-text { display: flex; flex-direction: column; }
    .logo-main {
      font-family: var(--font-display);
      font-size: 22px;
      font-weight: 700;
      color: var(--accent-blue);
      letter-spacing: 0.12em;
      line-height: 1;
    }
    .logo-sub {
      font-family: var(--font-mono);
      font-size: 8px;
      color: var(--text-muted);
      letter-spacing: 0.2em;
    }
    .header-center {
      display: flex;
      align-items: center;
      gap: 16px;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
    }
    .radar-animation {
      width: 36px; height: 36px;
      position: relative;
      flex-shrink: 0;
    }
    .radar-ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(0,212,255,0.3);
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      &.r1 { width: 36px; height: 36px; }
      &.r2 { width: 24px; height: 24px; border-color: rgba(0,212,255,0.5); }
      &.r3 { width: 12px; height: 12px; border-color: rgba(0,212,255,0.7); }
    }
    .radar-sweep {
      position: absolute;
      top: 50%; left: 50%;
      width: 18px; height: 18px;
      margin: -18px 0 0 0;
      transform-origin: bottom center;
      background: conic-gradient(from 0deg, transparent 80%, rgba(0,212,255,0.6));
      border-radius: 50%;
      animation: spin 3s linear infinite;
    }
    .radar-dot { position: absolute; top:50%; left:50%; width:4px; height:4px; background:var(--accent-blue); border-radius:50%; transform:translate(-50%,-50%); box-shadow: var(--glow-blue); }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .header-title { text-align: center; }
    .title-main {
      display: block;
      font-family: var(--font-display);
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: 0.2em;
    }
    .title-sub {
      display: block;
      font-family: var(--font-mono);
      font-size: 8px;
      color: var(--text-muted);
      letter-spacing: 0.3em;
    }
    .header-right { display: flex; align-items: center; gap: 20px; }
    .time-block { display: flex; flex-direction: column; align-items: flex-end; }
    .time-label { font-family: var(--font-mono); font-size: 9px; color: var(--text-muted); letter-spacing: 0.2em; }
    .time-value { font-family: var(--font-mono); font-size: 16px; color: var(--accent-cyan); letter-spacing: 0.1em; }
    .status-indicator { display: flex; align-items: center; gap: 6px; padding: 5px 12px; border: 1px solid rgba(57,255,122,0.3); border-radius: 4px; background: rgba(57,255,122,0.05); }
    .dot { width: 7px; height: 7px; background: var(--accent-green); border-radius: 50%; box-shadow: 0 0 8px var(--accent-green); animation: pulse 1.5s infinite; }
    .status-text { font-family: var(--font-mono); font-size: 11px; color: var(--accent-green); letter-spacing: 0.2em; }
  `]
})
export class HeaderComponent implements OnInit {
  utcTime$!: Observable<string>;

  ngOnInit() {
    this.utcTime$ = interval(1000).pipe(
      map(() => new Date().toUTCString().split(' ').slice(4, 5)[0])
    );
  }
}
