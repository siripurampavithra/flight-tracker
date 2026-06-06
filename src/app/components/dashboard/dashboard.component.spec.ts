import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { FlightService } from '../../services/flight.service';
import { CommonModule } from '@angular/common';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockFlightService: jasmine.SpyObj<FlightService>;

  const mockKpis = { total: 20, active: 12, delayed: 3, arrived: 3, scheduled: 2, cancelled: 0 };

  beforeEach(async () => {
    mockFlightService = jasmine.createSpyObj('FlightService', ['getKPIs']);
    mockFlightService.getKPIs.and.returnValue(of(mockKpis));

    await TestBed.configureTestingModule({
      declarations: [DashboardComponent],
      imports: [CommonModule],
      providers: [{ provide: FlightService, useValue: mockFlightService }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display KPI values from service', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('20');
    expect(compiled.textContent).toContain('12');
    expect(compiled.textContent).toContain('3');
  });

  it('should call getKPIs on init', () => {
    expect(mockFlightService.getKPIs).toHaveBeenCalled();
  });
});
