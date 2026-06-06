import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MapComponent } from './components/map/map.component';
import { FlightDetailsComponent } from './components/flight-details/flight-details.component';
import { SearchFilterComponent } from './components/search-filter/search-filter.component';
import { PlaybackComponent } from './components/playback/playback.component';
import { FlightsPageComponent } from './pages/flights-page/flights-page.component';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    DashboardComponent,
    MapComponent,
    FlightDetailsComponent,
    SearchFilterComponent,
    PlaybackComponent,
    FlightsPageComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
