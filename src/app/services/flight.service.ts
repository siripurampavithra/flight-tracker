import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map, interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Flight, FlightFilter, FlightStatus } from '../models/flight.model';

const MOCK_FLIGHTS: Flight[] = [
  {
    id: 'f1', flightNumber: 'AI-202', callsign: 'AIC202', aircraftType: 'Boeing 787-8',
    origin: { code: 'DEL', name: 'Indira Gandhi Intl', city: 'Delhi', country: 'India', lat: 28.5665, lng: 77.1031 },
    destination: { code: 'BOM', name: 'Chhatrapati Shivaji Intl', city: 'Mumbai', country: 'India', lat: 19.0896, lng: 72.8656 },
    status: 'active', estimatedDeparture: '2026-06-03T08:00:00', estimatedArrival: '2026-06-03T10:00:00',
    currentLat: 25.0, currentLng: 75.5, altitude: 35000, speed: 820, heading: 225, progress: 45
  },
  {
    id: 'f2', flightNumber: 'EK-524', callsign: 'UAE524', aircraftType: 'Airbus A380',
    origin: { code: 'DXB', name: 'Dubai Intl', city: 'Dubai', country: 'UAE', lat: 25.2532, lng: 55.3657 },
    destination: { code: 'LHR', name: 'Heathrow', city: 'London', country: 'UK', lat: 51.4700, lng: -0.4543 },
    status: 'active', estimatedDeparture: '2026-06-03T09:00:00', estimatedArrival: '2026-06-03T13:30:00',
    currentLat: 38.5, currentLng: 28.0, altitude: 39000, speed: 900, heading: 315, progress: 62
  },
  {
    id: 'f3', flightNumber: 'QF-1', callsign: 'QFA1', aircraftType: 'Airbus A380',
    origin: { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', lat: -33.9399, lng: 151.1753 },
    destination: { code: 'DXB', name: 'Dubai Intl', city: 'Dubai', country: 'UAE', lat: 25.2532, lng: 55.3657 },
    status: 'delayed', estimatedDeparture: '2026-06-03T07:00:00', estimatedArrival: '2026-06-03T16:00:00',
    currentLat: -20.0, currentLng: 110.0, altitude: 37000, speed: 880, heading: 285, progress: 30
  },
  {
    id: 'f4', flightNumber: 'AA-100', callsign: 'AAL100', aircraftType: 'Boeing 777-200',
    origin: { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', country: 'USA', lat: 40.6413, lng: -73.7781 },
    destination: { code: 'LHR', name: 'Heathrow', city: 'London', country: 'UK', lat: 51.4700, lng: -0.4543 },
    status: 'active', estimatedDeparture: '2026-06-03T10:00:00', estimatedArrival: '2026-06-03T22:00:00',
    currentLat: 50.0, currentLng: -30.0, altitude: 38000, speed: 870, heading: 45, progress: 70
  },
  {
    id: 'f5', flightNumber: 'LH-400', callsign: 'DLH400', aircraftType: 'Airbus A340-600',
    origin: { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', lat: 50.0379, lng: 8.5622 },
    destination: { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', country: 'USA', lat: 40.6413, lng: -73.7781 },
    status: 'active', estimatedDeparture: '2026-06-03T11:00:00', estimatedArrival: '2026-06-03T14:00:00',
    currentLat: 52.0, currentLng: -20.0, altitude: 36000, speed: 890, heading: 270, progress: 55
  },
  {
    id: 'f6', flightNumber: 'SQ-317', callsign: 'SIA317', aircraftType: 'Airbus A350-900',
    origin: { code: 'SIN', name: 'Changi Airport', city: 'Singapore', country: 'Singapore', lat: 1.3644, lng: 103.9915 },
    destination: { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', lat: -33.9399, lng: 151.1753 },
    status: 'arrived', estimatedDeparture: '2026-06-03T02:00:00', estimatedArrival: '2026-06-03T11:00:00',
    currentLat: -33.9399, currentLng: 151.1753, altitude: 0, speed: 0, heading: 0, progress: 100
  },
  {
    id: 'f7', flightNumber: 'BA-295', callsign: 'BAW295', aircraftType: 'Boeing 777-300ER',
    origin: { code: 'LHR', name: 'Heathrow', city: 'London', country: 'UK', lat: 51.4700, lng: -0.4543 },
    destination: { code: 'DXB', name: 'Dubai Intl', city: 'Dubai', country: 'UAE', lat: 25.2532, lng: 55.3657 },
    status: 'active', estimatedDeparture: '2026-06-03T08:30:00', estimatedArrival: '2026-06-03T18:30:00',
    currentLat: 40.0, currentLng: 20.0, altitude: 37000, speed: 860, heading: 130, progress: 48
  },
  {
    id: 'f8', flightNumber: 'UA-901', callsign: 'UAL901', aircraftType: 'Boeing 787-9',
    origin: { code: 'LAX', name: 'Los Angeles Intl', city: 'Los Angeles', country: 'USA', lat: 33.9416, lng: -118.4085 },
    destination: { code: 'NRT', name: 'Narita Intl', city: 'Tokyo', country: 'Japan', lat: 35.7647, lng: 140.3864 },
    status: 'active', estimatedDeparture: '2026-06-03T12:00:00', estimatedArrival: '2026-06-04T15:00:00',
    currentLat: 45.0, currentLng: -170.0, altitude: 38000, speed: 910, heading: 290, progress: 40
  },
  {
    id: 'f9', flightNumber: 'AF-447', callsign: 'AFR447', aircraftType: 'Airbus A330-200',
    origin: { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France', lat: 49.0097, lng: 2.5479 },
    destination: { code: 'GRU', name: 'Guarulhos Intl', city: 'São Paulo', country: 'Brazil', lat: -23.4356, lng: -46.4731 },
    status: 'delayed', estimatedDeparture: '2026-06-03T09:30:00', estimatedArrival: '2026-06-03T19:00:00',
    currentLat: 20.0, currentLng: -25.0, altitude: 36000, speed: 840, heading: 220, progress: 50
  },
  {
    id: 'f10', flightNumber: 'CX-841', callsign: 'CPA841', aircraftType: 'Boeing 777-300ER',
    origin: { code: 'HKG', name: 'Hong Kong Intl', city: 'Hong Kong', country: 'China', lat: 22.3080, lng: 113.9185 },
    destination: { code: 'LHR', name: 'Heathrow', city: 'London', country: 'UK', lat: 51.4700, lng: -0.4543 },
    status: 'active', estimatedDeparture: '2026-06-03T06:00:00', estimatedArrival: '2026-06-03T13:00:00',
    currentLat: 45.0, currentLng: 60.0, altitude: 39000, speed: 900, heading: 300, progress: 65
  },
  {
    id: 'f11', flightNumber: 'TK-001', callsign: 'THY001', aircraftType: 'Airbus A350-900',
    origin: { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', lat: 41.2608, lng: 28.7418 },
    destination: { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', country: 'USA', lat: 40.6413, lng: -73.7781 },
    status: 'scheduled', estimatedDeparture: '2026-06-03T16:00:00', estimatedArrival: '2026-06-03T20:00:00',
    currentLat: 41.2608, currentLng: 28.7418, altitude: 0, speed: 0, heading: 0, progress: 0
  },
  {
    id: 'f12', flightNumber: 'MH-370', callsign: 'MAS370', aircraftType: 'Boeing 777-200ER',
    origin: { code: 'KUL', name: 'Kuala Lumpur Intl', city: 'Kuala Lumpur', country: 'Malaysia', lat: 2.7456, lng: 101.7099 },
    destination: { code: 'NRT', name: 'Narita Intl', city: 'Tokyo', country: 'Japan', lat: 35.7647, lng: 140.3864 },
    status: 'active', estimatedDeparture: '2026-06-03T10:00:00', estimatedArrival: '2026-06-03T17:00:00',
    currentLat: 18.0, currentLng: 120.0, altitude: 35000, speed: 850, heading: 30, progress: 55
  },
  {
    id: 'f13', flightNumber: 'DL-199', callsign: 'DAL199', aircraftType: 'Airbus A350-900',
    origin: { code: 'ATL', name: 'Hartsfield-Jackson Intl', city: 'Atlanta', country: 'USA', lat: 33.6407, lng: -84.4277 },
    destination: { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France', lat: 49.0097, lng: 2.5479 },
    status: 'arrived', estimatedDeparture: '2026-06-03T01:00:00', estimatedArrival: '2026-06-03T13:00:00',
    currentLat: 49.0097, currentLng: 2.5479, altitude: 0, speed: 0, heading: 0, progress: 100
  },
  {
    id: 'f14', flightNumber: 'NH-006', callsign: 'ANA006', aircraftType: 'Boeing 777-300ER',
    origin: { code: 'NRT', name: 'Narita Intl', city: 'Tokyo', country: 'Japan', lat: 35.7647, lng: 140.3864 },
    destination: { code: 'LAX', name: 'Los Angeles Intl', city: 'Los Angeles', country: 'USA', lat: 33.9416, lng: -118.4085 },
    status: 'active', estimatedDeparture: '2026-06-03T11:00:00', estimatedArrival: '2026-06-03T04:00:00',
    currentLat: 48.0, currentLng: 165.0, altitude: 37000, speed: 880, heading: 60, progress: 38
  },
  {
    id: 'f15', flightNumber: 'KL-601', callsign: 'KLM601', aircraftType: 'Boeing 787-9',
    origin: { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', country: 'Netherlands', lat: 52.3086, lng: 4.7639 },
    destination: { code: 'ICN', name: 'Incheon Intl', city: 'Seoul', country: 'South Korea', lat: 37.4602, lng: 126.4407 },
    status: 'active', estimatedDeparture: '2026-06-03T09:00:00', estimatedArrival: '2026-06-04T04:00:00',
    currentLat: 60.0, currentLng: 80.0, altitude: 38000, speed: 895, heading: 70, progress: 42
  },
  {
    id: 'f16', flightNumber: 'QR-007', callsign: 'QTR007', aircraftType: 'Airbus A380',
    origin: { code: 'DOH', name: 'Hamad Intl', city: 'Doha', country: 'Qatar', lat: 25.2731, lng: 51.6082 },
    destination: { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', lat: -33.9399, lng: 151.1753 },
    status: 'delayed', estimatedDeparture: '2026-06-03T08:00:00', estimatedArrival: '2026-06-03T23:00:00',
    currentLat: 0.0, currentLng: 90.0, altitude: 36000, speed: 860, heading: 120, progress: 35
  },
  {
    id: 'f17', flightNumber: 'EY-464', callsign: 'ETD464', aircraftType: 'Boeing 787-9',
    origin: { code: 'AUH', name: 'Abu Dhabi Intl', city: 'Abu Dhabi', country: 'UAE', lat: 24.4330, lng: 54.6511 },
    destination: { code: 'BOM', name: 'Chhatrapati Shivaji Intl', city: 'Mumbai', country: 'India', lat: 19.0896, lng: 72.8656 },
    status: 'arrived', estimatedDeparture: '2026-06-03T05:00:00', estimatedArrival: '2026-06-03T08:00:00',
    currentLat: 19.0896, currentLng: 72.8656, altitude: 0, speed: 0, heading: 0, progress: 100
  },
  {
    id: 'f18', flightNumber: 'SV-35', callsign: 'SVA35', aircraftType: 'Boeing 777-200LR',
    origin: { code: 'RUH', name: 'King Khalid Intl', city: 'Riyadh', country: 'Saudi Arabia', lat: 24.9578, lng: 46.6989 },
    destination: { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', country: 'USA', lat: 40.6413, lng: -73.7781 },
    status: 'active', estimatedDeparture: '2026-06-03T07:00:00', estimatedArrival: '2026-06-03T17:00:00',
    currentLat: 42.0, currentLng: 0.0, altitude: 37000, speed: 870, heading: 300, progress: 58
  },
  {
    id: 'f19', flightNumber: 'ET-508', callsign: 'ETH508', aircraftType: 'Boeing 787-8',
    origin: { code: 'ADD', name: 'Bole Intl', city: 'Addis Ababa', country: 'Ethiopia', lat: 8.9779, lng: 38.7993 },
    destination: { code: 'DEL', name: 'Indira Gandhi Intl', city: 'Delhi', country: 'India', lat: 28.5665, lng: 77.1031 },
    status: 'scheduled', estimatedDeparture: '2026-06-03T18:00:00', estimatedArrival: '2026-06-03T23:00:00',
    currentLat: 8.9779, currentLng: 38.7993, altitude: 0, speed: 0, heading: 0, progress: 0
  },
  {
    id: 'f20', flightNumber: 'AY-006', callsign: 'FIN006', aircraftType: 'Airbus A350-900',
    origin: { code: 'HEL', name: 'Helsinki Vantaa', city: 'Helsinki', country: 'Finland', lat: 60.3172, lng: 24.9633 },
    destination: { code: 'HKG', name: 'Hong Kong Intl', city: 'Hong Kong', country: 'China', lat: 22.3080, lng: 113.9185 },
    status: 'active', estimatedDeparture: '2026-06-03T10:30:00', estimatedArrival: '2026-06-04T05:00:00',
    currentLat: 60.0, currentLng: 55.0, altitude: 38000, speed: 900, heading: 85, progress: 28
  }
];

export type PlaybackState = 'stopped' | 'playing' | 'paused';

export interface PlaybackStatus {
  state: PlaybackState;
  progress: number; // 0–100 overall timeline
  speed: number;    // 1x, 2x, 5x, 10x
}

@Injectable({ providedIn: 'root' })
export class FlightService {
  private baseFlights: Flight[] = JSON.parse(JSON.stringify(MOCK_FLIGHTS));
  private flights$ = new BehaviorSubject<Flight[]>(JSON.parse(JSON.stringify(MOCK_FLIGHTS)));
  private selectedFlight$ = new BehaviorSubject<Flight | null>(null);
  private filter$ = new BehaviorSubject<FlightFilter>({ search: '', status: '', origin: '', destination: '' });

  // Playback
  playbackStatus$ = new BehaviorSubject<PlaybackStatus>({ state: 'stopped', progress: 0, speed: 1 });
  private playbackStop$ = new Subject<void>();

  getFlights(): Observable<Flight[]> { return this.flights$.asObservable(); }

  getFilteredFlights(): Observable<Flight[]> {
    return combineLatest([this.flights$, this.filter$]).pipe(
      map(([flights, filter]) => flights.filter(f => {
        const searchMatch = !filter.search ||
          f.callsign.toLowerCase().includes(filter.search.toLowerCase()) ||
          f.flightNumber.toLowerCase().includes(filter.search.toLowerCase());
        const statusMatch = !filter.status || f.status === filter.status;
        const originMatch = !filter.origin || f.origin.code === filter.origin;
        const destMatch = !filter.destination || f.destination.code === filter.destination;
        return searchMatch && statusMatch && originMatch && destMatch;
      }))
    );
  }

  getSelectedFlight(): Observable<Flight | null> { return this.selectedFlight$.asObservable(); }
  selectFlight(flight: Flight | null): void { this.selectedFlight$.next(flight); }
  updateFilter(filter: FlightFilter): void { this.filter$.next(filter); }

  getKPIs(): Observable<{ total: number; active: number; delayed: number; arrived: number; scheduled: number; cancelled: number }> {
    return this.flights$.pipe(map(flights => ({
      total: flights.length,
      active: flights.filter(f => f.status === 'active').length,
      delayed: flights.filter(f => f.status === 'delayed').length,
      arrived: flights.filter(f => f.status === 'arrived').length,
      scheduled: flights.filter(f => f.status === 'scheduled').length,
      cancelled: flights.filter(f => f.status === 'cancelled').length,
    })));
  }

  getAirports(): Observable<string[]> {
    return this.flights$.pipe(map(flights => {
      const codes = new Set<string>();
      flights.forEach(f => { codes.add(f.origin.code); codes.add(f.destination.code); });
      return Array.from(codes).sort();
    }));
  }

  // ─── Playback ────────────────────────────────────────────
  getPlaybackStatus(): Observable<PlaybackStatus> { return this.playbackStatus$.asObservable(); }

  startPlayback(speed: number = 1): void {
    this.playbackStop$.next();
    const status = this.playbackStatus$.value;
    const startProgress = status.state === 'stopped' ? 0 : status.progress;
    this.playbackStatus$.next({ state: 'playing', progress: startProgress, speed });

    // Tick every 100ms; each tick advances timeline by (speed * 0.25)%
    interval(100).pipe(takeUntil(this.playbackStop$)).subscribe(() => {
      const cur = this.playbackStatus$.value;
      if (cur.state !== 'playing') return;
      const next = Math.min(cur.progress + cur.speed * 0.25, 100);
      this.playbackStatus$.next({ ...cur, progress: next });
      this._interpolateFlights(next);
      if (next >= 100) this.stopPlayback();
    });
  }

  pausePlayback(): void {
    this.playbackStop$.next();
    this.playbackStatus$.next({ ...this.playbackStatus$.value, state: 'paused' });
  }

  stopPlayback(): void {
    this.playbackStop$.next();
    this.playbackStatus$.next({ state: 'stopped', progress: 0, speed: 1 });
    this.flights$.next(JSON.parse(JSON.stringify(this.baseFlights)));
    const sel = this.selectedFlight$.value;
    if (sel) {
      const reset = this.flights$.value.find(f => f.id === sel.id) || null;
      this.selectedFlight$.next(reset);
    }
  }

  seekPlayback(progress: number): void {
    this.playbackStatus$.next({ ...this.playbackStatus$.value, progress });
    this._interpolateFlights(progress);
  }

  private _interpolateFlights(t: number): void {
    // t = 0..100 represents global timeline progress
    const updated = this.baseFlights.map(f => {
      const clone: Flight = JSON.parse(JSON.stringify(f));
      if (f.status === 'arrived' || f.status === 'scheduled' || f.status === 'cancelled') return clone;
      // Interpolate position between origin and destination using flight's base progress as start
      const baseT = f.progress / 100;
      const maxT = Math.min(1, baseT + (t / 100) * (1 - baseT));
      clone.progress = Math.round(maxT * 100);
      clone.currentLat = f.origin.lat + (f.destination.lat - f.origin.lat) * maxT;
      clone.currentLng = f.origin.lng + (f.destination.lng - f.origin.lng) * maxT;
      if (maxT >= 1) { clone.status = 'arrived'; clone.altitude = 0; clone.speed = 0; }
      return clone;
    });
    this.flights$.next(updated);
    const sel = this.selectedFlight$.value;
    if (sel) {
      const next = updated.find(f => f.id === sel.id) || null;
      this.selectedFlight$.next(next);
    }
  }
}
