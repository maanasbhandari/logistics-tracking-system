import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Customer } from '../models/customer.model';
import { Driver } from '../models/driver.model';
import { Hub } from '../models/hub.model';
import { Shipment, ShipmentRequest } from '../models/shipment.model';
import { TrackingEvent, TrackingEventRequest, ShipmentTimeline } from '../models/tracking-event.model';
import { DashboardStats } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly baseUrl: string =
    (window as any).__API_BASE_URL__ ||
    (window.location.hostname === 'localhost' && window.location.port === '4200'
      ? 'http://localhost:8080/api'
      : '/api');

  constructor(private http: HttpClient) {}

  // ---------------------------------------------------------------------------
  // Customer Endpoints
  // ---------------------------------------------------------------------------
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`).pipe(catchError(this.handleError));
  }

  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/customers/${id}`).pipe(catchError(this.handleError));
  }

  createCustomer(customer: Customer): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, customer).pipe(catchError(this.handleError));
  }

  updateCustomer(id: number, customer: Customer): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, customer).pipe(catchError(this.handleError));
  }

  deleteCustomer(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/customers/${id}`).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Driver Endpoints
  // ---------------------------------------------------------------------------
  getDrivers(availability?: string): Observable<Driver[]> {
    let url = `${this.baseUrl}/drivers`;
    if (availability) {
      url += `?availability=${availability}`;
    }
    return this.http.get<Driver[]>(url).pipe(catchError(this.handleError));
  }

  getDriver(id: number): Observable<Driver> {
    return this.http.get<Driver>(`${this.baseUrl}/drivers/${id}`).pipe(catchError(this.handleError));
  }

  createDriver(driver: Driver): Observable<Driver> {
    return this.http.post<Driver>(`${this.baseUrl}/drivers`, driver).pipe(catchError(this.handleError));
  }

  updateDriver(id: number, driver: Driver): Observable<Driver> {
    return this.http.put<Driver>(`${this.baseUrl}/drivers/${id}`, driver).pipe(catchError(this.handleError));
  }

  deleteDriver(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/drivers/${id}`).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Hub Endpoints
  // ---------------------------------------------------------------------------
  getHubs(): Observable<Hub[]> {
    return this.http.get<Hub[]>(`${this.baseUrl}/hubs`).pipe(catchError(this.handleError));
  }

  getHub(id: number): Observable<Hub> {
    return this.http.get<Hub>(`${this.baseUrl}/hubs/${id}`).pipe(catchError(this.handleError));
  }

  createHub(hub: Hub): Observable<Hub> {
    return this.http.post<Hub>(`${this.baseUrl}/hubs`, hub).pipe(catchError(this.handleError));
  }

  updateHub(id: number, hub: Hub): Observable<Hub> {
    return this.http.put<Hub>(`${this.baseUrl}/hubs/${id}`, hub).pipe(catchError(this.handleError));
  }

  deleteHub(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/hubs/${id}`).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Shipment Endpoints
  // ---------------------------------------------------------------------------
  getShipments(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments`).pipe(catchError(this.handleError));
  }

  getShipment(id: number): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/${id}`).pipe(catchError(this.handleError));
  }

  getShipmentByTrackingNumber(trackingNumber: string): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/tracking/${trackingNumber}`).pipe(catchError(this.handleError));
  }

  getShipmentTimeline(trackingNumber: string): Observable<ShipmentTimeline> {
    return this.http.get<ShipmentTimeline>(`${this.baseUrl}/shipments/${trackingNumber}/timeline`).pipe(catchError(this.handleError));
  }

  getOverdueShipments(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments/overdue`).pipe(catchError(this.handleError));
  }

  createShipment(shipment: ShipmentRequest): Observable<Shipment> {
    return this.http.post<Shipment>(`${this.baseUrl}/shipments`, shipment).pipe(catchError(this.handleError));
  }

  updateShipment(id: number, shipment: ShipmentRequest): Observable<Shipment> {
    return this.http.put<Shipment>(`${this.baseUrl}/shipments/${id}`, shipment).pipe(catchError(this.handleError));
  }

  deleteShipment(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/shipments/${id}`).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Tracking Event Endpoints
  // ---------------------------------------------------------------------------
  getTrackingEvents(shipmentId?: number): Observable<TrackingEvent[]> {
    let url = `${this.baseUrl}/tracking-events`;
    if (shipmentId) {
      url += `?shipmentId=${shipmentId}`;
    }
    return this.http.get<TrackingEvent[]>(url).pipe(catchError(this.handleError));
  }

  recordTrackingEvent(event: TrackingEventRequest): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(`${this.baseUrl}/tracking-events`, event).pipe(catchError(this.handleError));
  }

  updateTrackingEvent(id: number, remarks: string, updatedBy: string): Observable<TrackingEvent> {
    return this.http.put<TrackingEvent>(`${this.baseUrl}/tracking-events/${id}`, { remarks, updatedBy }).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Dashboard Metrics
  // ---------------------------------------------------------------------------
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`).pipe(catchError(this.handleError));
  }

  // ---------------------------------------------------------------------------
  // Centralized Error Handler
  // ---------------------------------------------------------------------------
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error && error.error.fieldErrors) {
        errorMessage = Object.values(error.error.fieldErrors).join(', ');
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    return throwError(() => new Error(errorMessage));
  }
}
