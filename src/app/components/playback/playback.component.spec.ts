import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, BehaviorSubject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { PlaybackComponent } from './playback.component';
import { FlightService, PlaybackStatus } from '../../services/flight.service';

describe('PlaybackComponent', () => {
  let component: PlaybackComponent;
  let fixture: ComponentFixture<PlaybackComponent>;
  let mockFlightService: jasmine.SpyObj<FlightService>;
  let statusSubject: BehaviorSubject<PlaybackStatus>;

  beforeEach(async () => {
    statusSubject = new BehaviorSubject<PlaybackStatus>({ state: 'stopped', progress: 0, speed: 1 });
    mockFlightService = jasmine.createSpyObj('FlightService', [
      'getPlaybackStatus', 'startPlayback', 'pausePlayback', 'stopPlayback', 'seekPlayback'
    ]);
    mockFlightService.getPlaybackStatus.and.returnValue(statusSubject.asObservable());
    (mockFlightService as any).playbackStatus$ = statusSubject;

    await TestBed.configureTestingModule({
      declarations: [PlaybackComponent],
      imports: [CommonModule],
      providers: [{ provide: FlightService, useValue: mockFlightService }]
    }).compileComponents();

    fixture = TestBed.createComponent(PlaybackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call startPlayback when togglePlay is called in stopped state', () => {
    component.togglePlay({ state: 'stopped', progress: 0, speed: 1 });
    expect(mockFlightService.startPlayback).toHaveBeenCalledWith(1);
  });

  it('should call pausePlayback when togglePlay is called in playing state', () => {
    component.togglePlay({ state: 'playing', progress: 50, speed: 1 });
    expect(mockFlightService.pausePlayback).toHaveBeenCalled();
  });

  it('should call stopPlayback on stop()', () => {
    component.stop();
    expect(mockFlightService.stopPlayback).toHaveBeenCalled();
  });

  it('should call seekPlayback on range input', () => {
    const mockEvent = { target: { value: '75' } } as unknown as Event;
    component.onSeek(mockEvent);
    expect(mockFlightService.seekPlayback).toHaveBeenCalledWith(75);
  });

  it('should display available speed options', () => {
    expect(component.speeds).toEqual([1, 2, 5, 10]);
  });
});
