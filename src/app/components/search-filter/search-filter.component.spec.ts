import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { SearchFilterComponent } from './search-filter.component';
import { FlightService } from '../../services/flight.service';

describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: ComponentFixture<SearchFilterComponent>;
  let mockFlightService: jasmine.SpyObj<FlightService>;

  beforeEach(async () => {
    mockFlightService = jasmine.createSpyObj('FlightService', ['getAirports', 'updateFilter']);
    mockFlightService.getAirports.and.returnValue(of(['DEL', 'BOM', 'DXB', 'LHR']));

    await TestBed.configureTestingModule({
      declarations: [SearchFilterComponent],
      imports: [ReactiveFormsModule, CommonModule],
      providers: [{ provide: FlightService, useValue: mockFlightService }]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with form controls', () => {
    expect(component).toBeTruthy();
    expect(component.filterForm).toBeDefined();
    expect(component.filterForm.get('search')).toBeTruthy();
    expect(component.filterForm.get('status')).toBeTruthy();
    expect(component.filterForm.get('origin')).toBeTruthy();
    expect(component.filterForm.get('destination')).toBeTruthy();
  });

  it('should call updateFilter when form changes', fakeAsync(() => {
    component.filterForm.patchValue({ search: 'UAE524' });
    tick(400);
    expect(mockFlightService.updateFilter).toHaveBeenCalled();
  }));

  it('should clear search on clearSearch()', () => {
    component.filterForm.patchValue({ search: 'TEST' });
    component.clearSearch();
    expect(component.filterForm.get('search')?.value).toBe('');
  });

  it('should reset all fields on resetFilters()', () => {
    component.filterForm.patchValue({ search: 'TEST', status: 'active', origin: 'DEL', destination: 'BOM' });
    component.resetFilters();
    const v = component.filterForm.value;
    expect(v.search).toBe('');
    expect(v.status).toBe('');
    expect(v.origin).toBe('');
    expect(v.destination).toBe('');
  });
});
