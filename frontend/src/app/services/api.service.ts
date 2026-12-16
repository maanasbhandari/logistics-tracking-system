import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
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

  private isStaticDeployment(err: HttpErrorResponse): boolean {
    const isRemote = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
    const isParsingHtml = err.status === 200 || (err.message && err.message.includes('Http failure during parsing'));
    return isRemote && (err.status === 0 || err.status === 404 || isParsingHtml);
  }

  private readonly seedCustomers: Customer[] = [
    { customerId: 1, customerCode: 'CUST-1001', name: 'Apex Electronics Pvt Ltd', phone: '+91 98450 12345', email: 'logistics@apexelectronics.in', customerType: 'ENTERPRISE' },
    { customerId: 2, customerCode: 'CUST-1002', name: 'Karnataka Pharma Dist.', phone: '+91 98860 54321', email: 'orders@karnatakapharma.com', customerType: 'CORPORATE' },
    { customerId: 3, customerCode: 'CUST-1003', name: 'Rohan Sharma', phone: '+91 99001 88776', email: 'rohan.sharma99@gmail.com', customerType: 'RETAIL' },
    { customerId: 4, customerCode: 'CUST-1004', name: 'Global Garments Export', phone: '+91 97412 33445', email: 'dispatch@globalgarments.co.in', customerType: 'ENTERPRISE' },
    { customerId: 5, customerCode: 'CUST-1005', name: 'Ananya Deshmukh', phone: '+91 94481 99221', email: 'ananya.desh@outlook.com', customerType: 'RETAIL' }
  ];

  private readonly seedDrivers: Driver[] = [
    { driverId: 1, driverCode: 'DRV-201', fullName: 'Ramesh Kumar', phone: '+91 91234 56780', licenceNumber: 'KA04-2018-0045892', availabilityStatus: 'ON_DUTY' },
    { driverId: 2, driverCode: 'DRV-202', fullName: 'Suresh Gowda', phone: '+91 91234 56781', licenceNumber: 'KA01-2019-0098451', availabilityStatus: 'AVAILABLE' },
    { driverId: 3, driverCode: 'DRV-203', fullName: 'Vikram Singh', phone: '+91 91234 56782', licenceNumber: 'MH12-2020-0033145', availabilityStatus: 'AVAILABLE' },
    { driverId: 4, driverCode: 'DRV-204', fullName: 'Abdul Malik', phone: '+91 91234 56783', licenceNumber: 'DL03-2017-0078129', availabilityStatus: 'OFF_DUTY' },
    { driverId: 5, driverCode: 'DRV-205', fullName: 'Manoj Patil', phone: '+91 91234 56784', licenceNumber: 'KA05-2021-0012903', availabilityStatus: 'ON_DUTY' }
  ];

  private readonly seedHubs: Hub[] = [
    { hubId: 1, hubCode: 'HUB-BLR-01', hubName: 'Bengaluru Central Sorting Hub', city: 'Bengaluru', address: 'Plot 45, Peenya Industrial Area 2nd Phase', contactNumber: '+91 80 2839 0101' },
    { hubId: 2, hubCode: 'HUB-BOM-01', hubName: 'Mumbai Gateway Logistics Hub', city: 'Mumbai', address: 'Bhiwandi Warehousing Complex, Unit 12', contactNumber: '+91 22 2789 4400' },
    { hubId: 3, hubCode: 'HUB-DEL-01', hubName: 'Delhi North Fulfillment Hub', city: 'Delhi', address: 'Transport Nagar, GT Karnal Road, Block C', contactNumber: '+91 11 2390 8822' },
    { hubId: 4, hubCode: 'HUB-HYD-01', hubName: 'Hyderabad Hi-Tech Logistics Park', city: 'Hyderabad', address: 'Near ORR Junction, Shamshabad', contactNumber: '+91 40 2400 6633' },
    { hubId: 5, hubCode: 'HUB-MAA-01', hubName: 'Chennai Coastal Gateway Hub', city: 'Chennai', address: 'Guindy Industrial Estate, Road No. 4', contactNumber: '+91 44 2250 1122' }
  ];

  private get seedShipments(): Shipment[] {
    return [
      { shipmentId: 1, trackingNumber: 'TRK-2026-9001', customer: this.seedCustomers[0], driver: this.seedDrivers[0], originHub: this.seedHubs[0], destinationAddress: 'Unit 302, Nariman Point Commercial Tower', destinationCity: 'Mumbai', createdDate: '2026-11-20T09:30:00', expectedDeliveryDate: '2026-11-23T18:00:00', shipmentStatus: 'DELIVERED', weight: 45.5 },
      { shipmentId: 2, trackingNumber: 'TRK-2026-9002', customer: this.seedCustomers[1], driver: this.seedDrivers[1], originHub: this.seedHubs[0], destinationAddress: 'Sector 18, Commercial Belt, Rohini', destinationCity: 'Delhi', createdDate: '2026-11-24T11:00:00', expectedDeliveryDate: '2026-11-28T17:00:00', shipmentStatus: 'IN_TRANSIT', weight: 12.8 },
      { shipmentId: 3, trackingNumber: 'TRK-2026-9003', customer: this.seedCustomers[2], driver: this.seedDrivers[2], originHub: this.seedHubs[1], destinationAddress: 'Flat 501, Lake View Residency, Powai', destinationCity: 'Mumbai', createdDate: '2026-11-25T14:15:00', expectedDeliveryDate: '2026-11-27T12:00:00', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 3.2 },
      { shipmentId: 4, trackingNumber: 'TRK-2026-9004', customer: this.seedCustomers[3], driver: this.seedDrivers[4], originHub: this.seedHubs[2], destinationAddress: 'B-44 Industrial Park, Okhla Phase 3', destinationCity: 'Delhi', createdDate: '2026-11-18T10:00:00', expectedDeliveryDate: '2026-11-22T17:00:00', shipmentStatus: 'DELAYED', weight: 180.0 },
      { shipmentId: 5, trackingNumber: 'TRK-2026-9005', customer: this.seedCustomers[4], driver: undefined, originHub: this.seedHubs[0], destinationAddress: 'House 22, 4th Cross, Malleshwaram', destinationCity: 'Bengaluru', createdDate: '2026-11-26T15:45:00', expectedDeliveryDate: '2026-11-29T18:00:00', shipmentStatus: 'CREATED', weight: 1.5 }
    ];
  }

  // ---------------------------------------------------------------------------
  // Customer Endpoints
  // ---------------------------------------------------------------------------
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`).pipe(
      catchError((err) => this.isStaticDeployment(err) ? of(this.seedCustomers) : this.handleError(err))
    );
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
    return this.http.get<Driver[]>(url).pipe(
      catchError((err) => this.isStaticDeployment(err)
        ? of(availability ? this.seedDrivers.filter((d) => d.availabilityStatus === availability) : this.seedDrivers)
        : this.handleError(err))
    );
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
    return this.http.get<Hub[]>(`${this.baseUrl}/hubs`).pipe(
      catchError((err) => this.isStaticDeployment(err) ? of(this.seedHubs) : this.handleError(err))
    );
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
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments`).pipe(
      catchError((err) => this.isStaticDeployment(err) ? of(this.seedShipments) : this.handleError(err))
    );
  }

  getShipment(id: number): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/${id}`).pipe(catchError(this.handleError));
  }

  getShipmentByTrackingNumber(trackingNumber: string): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/tracking/${trackingNumber}`).pipe(catchError(this.handleError));
  }

  getShipmentTimeline(trackingNumber: string): Observable<ShipmentTimeline> {
    return this.http.get<ShipmentTimeline>(`${this.baseUrl}/shipments/${trackingNumber}/timeline`).pipe(
      catchError((err) => {
        if (!this.isStaticDeployment(err)) return this.handleError(err);
        const ship = this.seedShipments.find((s) => s.trackingNumber === trackingNumber) || this.seedShipments[0];
        return of({
          shipment: ship,
          isOverdue: ship.shipmentStatus === 'DELAYED',
          events: [
            { eventId: 1, eventDateTime: ship.createdDate || '2026-11-20T09:35:00', eventStatus: 'CREATED', remarks: 'Consignment registered and barcode generated', updatedBy: 'Coordinator_BLR', hub: ship.originHub },
            { eventId: 2, eventDateTime: '2026-11-21T14:20:00', eventStatus: ship.shipmentStatus, remarks: `Current operational milestone: ${ship.shipmentStatus}`, updatedBy: ship.driver?.fullName || 'Hub_Operator', hub: ship.originHub }
          ]
        });
      })
    );
  }

  getOverdueShipments(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments/overdue`).pipe(
      catchError((err) => this.isStaticDeployment(err)
        ? of(this.seedShipments.filter((s) => s.shipmentStatus === 'DELAYED'))
        : this.handleError(err))
    );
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
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`).pipe(
      catchError((err) => this.isStaticDeployment(err)
        ? of({
            totalShipments: 5,
            inTransitCount: 1,
            outForDeliveryCount: 1,
            deliveredCount: 1,
            delayedCount: 1,
            pendingCount: 1,
            totalCustomers: 5,
            totalDrivers: 5,
            availableDrivers: 2,
            totalHubs: 5,
            statusBreakdown: { DELIVERED: 1, IN_TRANSIT: 1, OUT_FOR_DELIVERY: 1, DELAYED: 1, CREATED: 1 }
          })
        : this.handleError(err))
    );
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
