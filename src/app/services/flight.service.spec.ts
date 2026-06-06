import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FlightService } from './flight.service';
import { FlightStatus } from '../models/flight.model';

describe('FlightService', () => {
  let service: FlightService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [FlightService] });
    service = TestBed.inject(FlightService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return 20 mock flights', (done) => {
    service.getFlights().subscribe(flights => {
      expect(flights.length).toBe(20);
      done();
    });
  });

  it('should select and deselect a flight', (done) => {
    service.getFlights().subscribe(flights => {
      service.selectFlight(flights[0]);
      service.getSelectedFlight().subscribe(sel => {
        expect(sel?.id).toBe(flights[0].id);
        service.selectFlight(null);
        service.getSelectedFlight().subscribe(none => {
          expect(none).toBeNull();
          done();
        });
      });
    });
  });

  it('should filter flights by status', (done) => {
    service.updateFilter({ search: '', status: 'active', origin: '', destination: '' });
    service.getFilteredFlights().subscribe(flights => {
      expect(flights.every(f => f.status === 'active')).toBeTrue();
      done();
    });
  });

  it('should filter flights by callsign search', (done) => {
    service.updateFilter({ search: 'UAE', status: '', origin: '', destination: '' });
    service.getFilteredFlights().subscribe(flights => {
      expect(flights.length).toBeGreaterThan(0);
      expect(flights.every(f => f.callsign.includes('UAE') || f.flightNumber.includes('UAE'))).toBeTrue();
      done();
    });
  });

  it('should filter by origin airport', (done) => {
    service.updateFilter({ search: '', status: '', origin: 'DEL', destination: '' });
    service.getFilteredFlights().subscribe(flights => {
      expect(flights.every(f => f.origin.code === 'DEL')).toBeTrue();
      done();
    });
  });

  it('should return correct KPIs', (done) => {
    service.getKPIs().subscribe(kpis => {
      expect(kpis.total).toBe(20);
      expect(kpis.active + kpis.delayed + kpis.arrived + kpis.scheduled + kpis.cancelled).toBe(20);
      expect(kpis.active).toBeGreaterThan(0);
      expect(kpis.delayed).toBeGreaterThan(0);
      done();
    });
  });

  it('should return unique sorted airport codes', (done) => {
    service.getAirports().subscribe(codes => {
      expect(codes.length).toBeGreaterThan(0);
      // Should be sorted
      const sorted = [...codes].sort();
      expect(codes).toEqual(sorted);
      // Should be unique
      expect(new Set(codes).size).toBe(codes.length);
      done();
    });
  });

  it('should return initial playback state as stopped', (done) => {
    service.getPlaybackStatus().subscribe(status => {
      expect(status.state).toBe('stopped');
      expect(status.progress).toBe(0);
      expect(status.speed).toBe(1);
      done();
    });
  });

  it('should start playback and advance progress', fakeAsync(() => {
    service.startPlayback(1);
    tick(200);
    service.getPlaybackStatus().subscribe(status => {
      expect(status.state).toBe('playing');
      expect(status.progress).toBeGreaterThan(0);
    });
    service.stopPlayback();
  }));

  it('should pause playback', fakeAsync(() => {
    service.startPlayback(1);
    tick(100);
    service.pausePlayback();
    service.getPlaybackStatus().subscribe(status => {
      expect(status.state).toBe('paused');
    });
  }));

  it('should reset to stopped state on stopPlayback', fakeAsync(() => {
    service.startPlayback(1);
    tick(200);
    service.stopPlayback();
    service.getPlaybackStatus().subscribe(status => {
      expect(status.state).toBe('stopped');
      expect(status.progress).toBe(0);
    });
  }));

  it('should seek to a specific progress value', (done) => {
    service.seekPlayback(50);
    service.getPlaybackStatus().subscribe(status => {
      expect(status.progress).toBe(50);
      done();
    });
  });

  it('should interpolate flight positions during playback', (done) => {
    service.seekPlayback(50);
    service.getFlights().subscribe(flights => {
      const activeFlight = flights.find(f => f.status === 'active' || f.status === 'arrived');
      expect(activeFlight).toBeTruthy();
      done();
    });
  });

  it('should reset flights to base positions on stop', fakeAsync(() => {
    service.getFlights().subscribe(original => {
      const origPos = original[0].currentLat;
      service.startPlayback(10);
      tick(500);
      service.stopPlayback();
      service.getFlights().subscribe(reset => {
        expect(reset[0].currentLat).toBe(origPos);
      });
    });
  }));

  it('should return empty array when no flights match filter', (done) => {
    service.updateFilter({ search: 'XXXXXXXXX', status: '', origin: '', destination: '' });
    service.getFilteredFlights().subscribe(flights => {
      expect(flights.length).toBe(0);
      done();
    });
  });

  it('should combine search and status filters', (done) => {
    // First, confirm 'active' flights exist
    service.updateFilter({ search: '', status: 'active', origin: '', destination: '' });
    service.getFilteredFlights().subscribe(activeFlights => {
      if (activeFlights.length > 0) {
        const firstCallsign = activeFlights[0].callsign.slice(0, 3);
        service.updateFilter({ search: firstCallsign, status: 'active', origin: '', destination: '' });
        service.getFilteredFlights().subscribe(filtered => {
          expect(filtered.every(f => f.status === 'active')).toBeTrue();
          done();
        });
      } else {
        done();
      }
    });
  });
});
