import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ShipmentManagementComponent } from './components/shipment-management/shipment-management.component';
import { TrackingTimelineComponent } from './components/tracking-timeline/tracking-timeline.component';
import { CustomerManagementComponent } from './components/customer-management/customer-management.component';
import { DriverManagementComponent } from './components/driver-management/driver-management.component';
import { HubManagementComponent } from './components/hub-management/hub-management.component';
import { DvzAnalyticsComponent } from './components/dvz-analytics/dvz-analytics.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'analytics', component: DvzAnalyticsComponent },
  { path: 'shipments', component: ShipmentManagementComponent },
  { path: 'tracking/:trackingNumber', component: TrackingTimelineComponent },
  { path: 'customers', component: CustomerManagementComponent },
  { path: 'drivers', component: DriverManagementComponent },
  { path: 'hubs', component: HubManagementComponent },
  { path: '**', redirectTo: 'dashboard' }
];
