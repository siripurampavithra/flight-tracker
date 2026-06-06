export type FlightStatus = 'active' | 'delayed' | 'arrived' | 'scheduled' | 'cancelled';

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  callsign: string;
  aircraftType: string;
  origin: Airport;
  destination: Airport;
  status: FlightStatus;
  estimatedDeparture: string;
  estimatedArrival: string;
  currentLat: number;
  currentLng: number;
  altitude: number;
  speed: number;
  heading: number;
  progress: number; // 0-100 percent of route completed
}

export interface FlightFilter {
  search: string;
  status: FlightStatus | '';
  origin: string;
  destination: string;
}
