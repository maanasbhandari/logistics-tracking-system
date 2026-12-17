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

interface DemoStore {
  customers: Customer[];
  drivers: Driver[];
  hubs: Hub[];
  shipments: Shipment[];
  events: (TrackingEvent & { shipmentId: number })[];
  nextIds: { customer: number; driver: number; hub: number; shipment: number; event: number };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly storageKey = 'lts_demo_store_v1';
  private staticMode = false;

  private readonly baseUrl: string =
    (window as any).__API_BASE_URL__ ||
    ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port === '4200'
      ? 'http://localhost:8080/api'
      : '/api');

  constructor(private http: HttpClient) {}

  private isStaticFallbackEligible(err: HttpErrorResponse): boolean {
    const isRemote = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
    const hasExplicitApi = Boolean((window as any).__API_BASE_URL__);
    if (!isRemote || hasExplicitApi) {
      return false;
    }
    const isParsingHtml = err.status === 200 || (err.message && err.message.includes('Http failure during parsing'));
    const eligible = err.status === 0 || err.status === 404 || err.status === 405 || isParsingHtml;
    if (eligible) {
      this.staticMode = true;
    }
    return eligible;
  }

  private withStaticFallback<T>(obs: Observable<T>, fallbackFn: () => T): Observable<T> {
    if (this.staticMode) {
      try {
        return of(fallbackFn());
      } catch (e: any) {
        return throwError(() => new Error(e?.message || 'Operation failed'));
      }
    }
    return obs.pipe(
      catchError((err: HttpErrorResponse) => {
        if (this.isStaticFallbackEligible(err)) {
          try {
            return of(fallbackFn());
          } catch (e: any) {
            return throwError(() => new Error(e?.message || 'Operation failed'));
          }
        }
        return this.handleError(err);
      })
    );
  }

  private createInitialStore(): DemoStore {
    const customers: Customer[] = [
      { customerId: 1, customerCode: 'CUST-1001', name: 'Apex Electronics Pvt Ltd', phone: '+91 98450 12345', email: 'logistics@apexelectronics.in', customerType: 'ENTERPRISE' },
      { customerId: 2, customerCode: 'CUST-1002', name: 'Karnataka Pharma Dist.', phone: '+91 98860 54321', email: 'orders@karnatakapharma.com', customerType: 'CORPORATE' },
      { customerId: 3, customerCode: 'CUST-1003', name: 'Rohan Sharma', phone: '+91 99001 88776', email: 'rohan.sharma99@gmail.com', customerType: 'RETAIL' },
      { customerId: 4, customerCode: 'CUST-1004', name: 'Global Garments Export', phone: '+91 97412 33445', email: 'dispatch@globalgarments.co.in', customerType: 'ENTERPRISE' },
      { customerId: 5, customerCode: 'CUST-1005', name: 'Ananya Deshmukh', phone: '+91 94481 99221', email: 'ananya.desh@outlook.com', customerType: 'RETAIL' }
    ];

    const drivers: Driver[] = [
      { driverId: 1, driverCode: 'DRV-201', fullName: 'Ramesh Kumar', phone: '+91 91234 56780', licenceNumber: 'KA04-2018-0045892', availabilityStatus: 'ON_DUTY' },
      { driverId: 2, driverCode: 'DRV-202', fullName: 'Suresh Gowda', phone: '+91 91234 56781', licenceNumber: 'KA01-2019-0098451', availabilityStatus: 'AVAILABLE' },
      { driverId: 3, driverCode: 'DRV-203', fullName: 'Vikram Singh', phone: '+91 91234 56782', licenceNumber: 'MH12-2020-0033145', availabilityStatus: 'AVAILABLE' },
      { driverId: 4, driverCode: 'DRV-204', fullName: 'Abdul Malik', phone: '+91 91234 56783', licenceNumber: 'DL03-2017-0078129', availabilityStatus: 'OFF_DUTY' },
      { driverId: 5, driverCode: 'DRV-205', fullName: 'Manoj Patil', phone: '+91 91234 56784', licenceNumber: 'KA05-2021-0012903', availabilityStatus: 'ON_DUTY' }
    ];

    const hubs: Hub[] = [
      { hubId: 1, hubCode: 'HUB-BLR-01', hubName: 'Bengaluru Central Sorting Hub', city: 'Bengaluru', address: 'Plot 45, Peenya Industrial Area 2nd Phase', contactNumber: '+91 80 2839 0101' },
      { hubId: 2, hubCode: 'HUB-BOM-01', hubName: 'Mumbai Gateway Logistics Hub', city: 'Mumbai', address: 'Bhiwandi Warehousing Complex, Unit 12', contactNumber: '+91 22 2789 4400' },
      { hubId: 3, hubCode: 'HUB-DEL-01', hubName: 'Delhi North Fulfillment Hub', city: 'Delhi', address: 'Transport Nagar, GT Karnal Road, Block C', contactNumber: '+91 11 2390 8822' },
      { hubId: 4, hubCode: 'HUB-HYD-01', hubName: 'Hyderabad Hi-Tech Logistics Park', city: 'Hyderabad', address: 'Near ORR Junction, Shamshabad', contactNumber: '+91 40 2400 6633' },
      { hubId: 5, hubCode: 'HUB-MAA-01', hubName: 'Chennai Coastal Gateway Hub', city: 'Chennai', address: 'Guindy Industrial Estate, Road No. 4', contactNumber: '+91 44 2250 1122' }
    ];

    const shipments: Shipment[] = [
      { shipmentId: 1, trackingNumber: 'TRK-2026-9001', customer: customers[0], driver: drivers[0], originHub: hubs[0], destinationAddress: 'Unit 302, Nariman Point Commercial Tower', destinationCity: 'Mumbai', createdDate: '2026-11-20T09:30:00', expectedDeliveryDate: '2026-11-23T18:00:00', shipmentStatus: 'DELIVERED', weight: 45.5 },
      { shipmentId: 2, trackingNumber: 'TRK-2026-9002', customer: customers[1], driver: drivers[1], originHub: hubs[0], destinationAddress: 'Sector 18, Commercial Belt, Rohini', destinationCity: 'Delhi', createdDate: '2026-11-24T11:00:00', expectedDeliveryDate: '2026-11-28T17:00:00', shipmentStatus: 'IN_TRANSIT', weight: 12.8 },
      { shipmentId: 3, trackingNumber: 'TRK-2026-9003', customer: customers[2], driver: drivers[2], originHub: hubs[1], destinationAddress: 'Flat 501, Lake View Residency, Powai', destinationCity: 'Mumbai', createdDate: '2026-11-25T14:15:00', expectedDeliveryDate: '2026-11-27T12:00:00', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 3.2 },
      { shipmentId: 4, trackingNumber: 'TRK-2026-9004', customer: customers[3], driver: drivers[4], originHub: hubs[2], destinationAddress: 'B-44 Industrial Park, Okhla Phase 3', destinationCity: 'Delhi', createdDate: '2026-11-18T10:00:00', expectedDeliveryDate: '2026-11-22T17:00:00', shipmentStatus: 'DELAYED', weight: 180.0 },
      { shipmentId: 5, trackingNumber: 'TRK-2026-9005', customer: customers[4], driver: undefined, originHub: hubs[0], destinationAddress: 'House 22, 4th Cross, Malleshwaram', destinationCity: 'Bengaluru', createdDate: '2026-11-26T15:45:00', expectedDeliveryDate: '2026-11-29T18:00:00', shipmentStatus: 'CREATED', weight: 1.5 }
    ];

    const events: (TrackingEvent & { shipmentId: number })[] = [
      { eventId: 1, shipmentId: 1, eventDateTime: '2026-11-20T09:35:00', eventStatus: 'CREATED', hub: hubs[0], remarks: 'Consignment registered and barcode generated', updatedBy: 'Coordinator_BLR' },
      { eventId: 2, shipmentId: 1, eventDateTime: '2026-11-20T14:20:00', eventStatus: 'PICKED_UP', hub: hubs[0], remarks: 'Picked up by Driver Ramesh Kumar', updatedBy: 'Ramesh Kumar (DRV-201)' },
      { eventId: 3, shipmentId: 1, eventDateTime: '2026-11-21T08:00:00', eventStatus: 'IN_TRANSIT', hub: hubs[0], remarks: 'Departed Bengaluru Sorting Facility towards Mumbai Hub', updatedBy: 'Supervisor_Suresh' },
      { eventId: 4, shipmentId: 1, eventDateTime: '2026-11-22T16:45:00', eventStatus: 'ARRIVED_AT_HUB', hub: hubs[1], remarks: 'Received at Mumbai Gateway Logistics Hub', updatedBy: 'HubOperator_BOM' },
      { eventId: 5, shipmentId: 1, eventDateTime: '2026-11-23T09:15:00', eventStatus: 'OUT_FOR_DELIVERY', hub: hubs[1], remarks: 'Assigned to local delivery van for final drop', updatedBy: 'Ramesh Kumar (DRV-201)' },
      { eventId: 6, shipmentId: 1, eventDateTime: '2026-11-23T15:30:00', eventStatus: 'DELIVERED', hub: hubs[1], remarks: 'Delivered to Mr. Verma at reception with signature', updatedBy: 'Ramesh Kumar (DRV-201)' },
      { eventId: 7, shipmentId: 2, eventDateTime: '2026-11-24T11:05:00', eventStatus: 'CREATED', hub: hubs[0], remarks: 'Pharma parcel booked with temperature care flag', updatedBy: 'Coordinator_BLR' },
      { eventId: 8, shipmentId: 2, eventDateTime: '2026-11-24T16:30:00', eventStatus: 'PICKED_UP', hub: hubs[0], remarks: 'Loaded on long-haul container vehicle', updatedBy: 'Suresh Gowda (DRV-202)' },
      { eventId: 9, shipmentId: 2, eventDateTime: '2026-11-25T07:15:00', eventStatus: 'IN_TRANSIT', hub: hubs[0], remarks: 'En route via NH-44 towards Delhi Transit Corridor', updatedBy: 'Dispatch_HQ' },
      { eventId: 10, shipmentId: 3, eventDateTime: '2026-11-25T14:20:00', eventStatus: 'CREATED', hub: hubs[1], remarks: 'E-commerce retail shipment logged', updatedBy: 'Coordinator_BOM' },
      { eventId: 11, shipmentId: 3, eventDateTime: '2026-11-26T08:10:00', eventStatus: 'ARRIVED_AT_HUB', hub: hubs[1], remarks: 'Sorted into Powai delivery cluster', updatedBy: 'HubOperator_BOM' },
      { eventId: 12, shipmentId: 3, eventDateTime: '2026-11-26T10:45:00', eventStatus: 'OUT_FOR_DELIVERY', hub: hubs[1], remarks: 'Driver out for doorstep delivery', updatedBy: 'Vikram Singh (DRV-203)' },
      { eventId: 13, shipmentId: 4, eventDateTime: '2026-11-18T10:05:00', eventStatus: 'CREATED', hub: hubs[2], remarks: 'Heavy export textile cargo registered', updatedBy: 'Coordinator_DEL' },
      { eventId: 14, shipmentId: 4, eventDateTime: '2026-11-19T12:00:00', eventStatus: 'PICKED_UP', hub: hubs[2], remarks: 'Cargo loaded onto truck DL-01-A-8821', updatedBy: 'Manoj Patil (DRV-205)' },
      { eventId: 15, shipmentId: 4, eventDateTime: '2026-11-21T18:30:00', eventStatus: 'EXCEPTION', hub: hubs[2], remarks: 'Interstate transit checkpost delay due to documentation review', updatedBy: 'ControlTower_North' },
      { eventId: 16, shipmentId: 4, eventDateTime: '2026-11-24T14:00:00', eventStatus: 'IN_TRANSIT', hub: hubs[2], remarks: 'Clearance obtained; revised ETA communicated to consignee', updatedBy: 'Supervisor_Manoj' },
      { eventId: 17, shipmentId: 5, eventDateTime: '2026-11-26T15:45:00', eventStatus: 'CREATED', hub: hubs[0], remarks: 'Shipment manifested at Bengaluru Central. Awaiting driver assignment.', updatedBy: 'Coordinator_BLR' }
    ];

    return {
      customers,
      drivers,
      hubs,
      shipments,
      events,
      nextIds: { customer: 6, driver: 6, hub: 6, shipment: 6, event: 18 }
    };
  }

  private getStore(): DemoStore {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        return JSON.parse(raw) as DemoStore;
      }
    } catch {}
    const initial = this.createInitialStore();
    this.saveStore(initial);
    return initial;
  }

  private saveStore(store: DemoStore): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(store));
    } catch {}
  }

  private isShipmentOverdue(s: Shipment): boolean {
    if (s.shipmentStatus === 'DELIVERED' || s.shipmentStatus === 'CANCELLED') {
      return false;
    }
    if (s.shipmentStatus === 'DELAYED') {
      return true;
    }
    return new Date(s.expectedDeliveryDate).getTime() < Date.now();
  }

  // ---------------------------------------------------------------------------
  // Customer Endpoints
  // ---------------------------------------------------------------------------
  getCustomers(): Observable<Customer[]> {
    return this.withStaticFallback(
      this.http.get<Customer[]>(`${this.baseUrl}/customers`),
      () => this.getStore().customers
    );
  }

  getCustomer(id: number): Observable<Customer> {
    return this.withStaticFallback(
      this.http.get<Customer>(`${this.baseUrl}/customers/${id}`),
      () => {
        const found = this.getStore().customers.find((c) => c.customerId === id);
        if (!found) throw new Error(`Customer not found with id: ${id}`);
        return found;
      }
    );
  }

  createCustomer(customer: Customer): Observable<Customer> {
    return this.withStaticFallback(
      this.http.post<Customer>(`${this.baseUrl}/customers`, customer),
      () => {
        const store = this.getStore();
        if (store.customers.some((c) => c.customerCode === customer.customerCode)) {
          throw new Error(`Customer code already exists: ${customer.customerCode}`);
        }
        if (store.customers.some((c) => c.email === customer.email)) {
          throw new Error(`Customer email already registered: ${customer.email}`);
        }
        const created: Customer = { ...customer, customerId: store.nextIds.customer++ };
        store.customers.push(created);
        this.saveStore(store);
        return created;
      }
    );
  }

  updateCustomer(id: number, customer: Customer): Observable<Customer> {
    return this.withStaticFallback(
      this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, customer),
      () => {
        const store = this.getStore();
        const idx = store.customers.findIndex((c) => c.customerId === id);
        if (idx === -1) throw new Error(`Customer not found with id: ${id}`);
        const updated: Customer = { ...customer, customerId: id };
        store.customers[idx] = updated;
        store.shipments.forEach((s) => {
          if (s.customer?.customerId === id) s.customer = updated;
        });
        this.saveStore(store);
        return updated;
      }
    );
  }

  deleteCustomer(id: number): Observable<any> {
    return this.withStaticFallback(
      this.http.delete(`${this.baseUrl}/customers/${id}`),
      () => {
        const store = this.getStore();
        const linked = store.shipments.filter((s) => s.customer?.customerId === id).length;
        if (linked > 0) {
          throw new Error(`Cannot delete customer. ${linked} linked shipments exist.`);
        }
        store.customers = store.customers.filter((c) => c.customerId !== id);
        this.saveStore(store);
        return { message: 'Customer deleted successfully.' };
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Driver Endpoints
  // ---------------------------------------------------------------------------
  getDrivers(availability?: string): Observable<Driver[]> {
    let url = `${this.baseUrl}/drivers`;
    if (availability) {
      url += `?availability=${availability}`;
    }
    return this.withStaticFallback(
      this.http.get<Driver[]>(url),
      () => {
        const drivers = this.getStore().drivers;
        return availability ? drivers.filter((d) => d.availabilityStatus === availability) : drivers;
      }
    );
  }

  getDriver(id: number): Observable<Driver> {
    return this.withStaticFallback(
      this.http.get<Driver>(`${this.baseUrl}/drivers/${id}`),
      () => {
        const found = this.getStore().drivers.find((d) => d.driverId === id);
        if (!found) throw new Error(`Driver not found with id: ${id}`);
        return found;
      }
    );
  }

  createDriver(driver: Driver): Observable<Driver> {
    return this.withStaticFallback(
      this.http.post<Driver>(`${this.baseUrl}/drivers`, driver),
      () => {
        const store = this.getStore();
        if (store.drivers.some((d) => d.driverCode === driver.driverCode)) {
          throw new Error(`Driver code already exists: ${driver.driverCode}`);
        }
        if (store.drivers.some((d) => d.licenceNumber === driver.licenceNumber)) {
          throw new Error(`Licence number already registered: ${driver.licenceNumber}`);
        }
        const created: Driver = { ...driver, driverId: store.nextIds.driver++ };
        store.drivers.push(created);
        this.saveStore(store);
        return created;
      }
    );
  }

  updateDriver(id: number, driver: Driver): Observable<Driver> {
    return this.withStaticFallback(
      this.http.put<Driver>(`${this.baseUrl}/drivers/${id}`, driver),
      () => {
        const store = this.getStore();
        const idx = store.drivers.findIndex((d) => d.driverId === id);
        if (idx === -1) throw new Error(`Driver not found with id: ${id}`);
        const updated: Driver = { ...driver, driverId: id };
        store.drivers[idx] = updated;
        store.shipments.forEach((s) => {
          if (s.driver?.driverId === id) s.driver = updated;
        });
        this.saveStore(store);
        return updated;
      }
    );
  }

  deleteDriver(id: number): Observable<any> {
    return this.withStaticFallback(
      this.http.delete(`${this.baseUrl}/drivers/${id}`),
      () => {
        const store = this.getStore();
        const active = store.shipments.filter(
          (s) => s.driver?.driverId === id && s.shipmentStatus !== 'DELIVERED' && s.shipmentStatus !== 'CANCELLED'
        ).length;
        if (active > 0) {
          throw new Error(`Cannot delete driver with active in-progress shipments (${active}).`);
        }
        store.drivers = store.drivers.filter((d) => d.driverId !== id);
        this.saveStore(store);
        return { message: 'Driver deleted successfully.' };
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Hub Endpoints
  // ---------------------------------------------------------------------------
  getHubs(): Observable<Hub[]> {
    return this.withStaticFallback(
      this.http.get<Hub[]>(`${this.baseUrl}/hubs`),
      () => this.getStore().hubs
    );
  }

  getHub(id: number): Observable<Hub> {
    return this.withStaticFallback(
      this.http.get<Hub>(`${this.baseUrl}/hubs/${id}`),
      () => {
        const found = this.getStore().hubs.find((h) => h.hubId === id);
        if (!found) throw new Error(`Hub not found with id: ${id}`);
        return found;
      }
    );
  }

  createHub(hub: Hub): Observable<Hub> {
    return this.withStaticFallback(
      this.http.post<Hub>(`${this.baseUrl}/hubs`, hub),
      () => {
        const store = this.getStore();
        if (store.hubs.some((h) => h.hubCode === hub.hubCode)) {
          throw new Error(`Hub code already exists: ${hub.hubCode}`);
        }
        const created: Hub = { ...hub, hubId: store.nextIds.hub++ };
        store.hubs.push(created);
        this.saveStore(store);
        return created;
      }
    );
  }

  updateHub(id: number, hub: Hub): Observable<Hub> {
    return this.withStaticFallback(
      this.http.put<Hub>(`${this.baseUrl}/hubs/${id}`, hub),
      () => {
        const store = this.getStore();
        const idx = store.hubs.findIndex((h) => h.hubId === id);
        if (idx === -1) throw new Error(`Hub not found with id: ${id}`);
        const updated: Hub = { ...hub, hubId: id };
        store.hubs[idx] = updated;
        store.shipments.forEach((s) => {
          if (s.originHub?.hubId === id) s.originHub = updated;
        });
        this.saveStore(store);
        return updated;
      }
    );
  }

  deleteHub(id: number): Observable<any> {
    return this.withStaticFallback(
      this.http.delete(`${this.baseUrl}/hubs/${id}`),
      () => {
        const store = this.getStore();
        store.hubs = store.hubs.filter((h) => h.hubId !== id);
        this.saveStore(store);
        return { message: 'Hub deleted successfully.' };
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Shipment Endpoints
  // ---------------------------------------------------------------------------
  getShipments(): Observable<Shipment[]> {
    return this.withStaticFallback(
      this.http.get<Shipment[]>(`${this.baseUrl}/shipments`),
      () => this.getStore().shipments
    );
  }

  getShipment(id: number): Observable<Shipment> {
    return this.withStaticFallback(
      this.http.get<Shipment>(`${this.baseUrl}/shipments/${id}`),
      () => {
        const found = this.getStore().shipments.find((s) => s.shipmentId === id);
        if (!found) throw new Error(`Shipment not found with id: ${id}`);
        return found;
      }
    );
  }

  getShipmentByTrackingNumber(trackingNumber: string): Observable<Shipment> {
    return this.withStaticFallback(
      this.http.get<Shipment>(`${this.baseUrl}/shipments/tracking/${trackingNumber}`),
      () => {
        const found = this.getStore().shipments.find((s) => s.trackingNumber === trackingNumber);
        if (!found) throw new Error(`Shipment not found with tracking number: ${trackingNumber}`);
        return found;
      }
    );
  }

  getShipmentTimeline(trackingNumber: string): Observable<ShipmentTimeline> {
    return this.withStaticFallback(
      this.http.get<ShipmentTimeline>(`${this.baseUrl}/shipments/${trackingNumber}/timeline`),
      () => {
        const store = this.getStore();
        const ship = store.shipments.find((s) => s.trackingNumber === trackingNumber);
        if (!ship) {
          throw new Error(`Shipment not found with tracking number: ${trackingNumber}`);
        }
        const events = store.events
          .filter((e) => e.shipmentId === ship.shipmentId)
          .sort((a, b) => new Date(a.eventDateTime).getTime() - new Date(b.eventDateTime).getTime());
        return {
          shipment: ship,
          isOverdue: this.isShipmentOverdue(ship),
          events
        };
      }
    );
  }

  getOverdueShipments(): Observable<Shipment[]> {
    return this.withStaticFallback(
      this.http.get<Shipment[]>(`${this.baseUrl}/shipments/overdue`),
      () => this.getStore().shipments.filter((s) => this.isShipmentOverdue(s))
    );
  }

  createShipment(req: ShipmentRequest): Observable<Shipment> {
    return this.withStaticFallback(
      this.http.post<Shipment>(`${this.baseUrl}/shipments`, req),
      () => {
        const store = this.getStore();
        const trackingNumber = (req.trackingNumber || '').trim() || `TRK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        if (store.shipments.some((s) => s.trackingNumber === trackingNumber)) {
          throw new Error(`Tracking number already exists: ${trackingNumber}`);
        }
        const customer = store.customers.find((c) => c.customerId === Number(req.customerId));
        if (!customer) throw new Error(`Customer not found with id: ${req.customerId}`);
        const originHub = store.hubs.find((h) => h.hubId === Number(req.originHubId));
        if (!originHub) throw new Error(`Origin Hub not found with id: ${req.originHubId}`);
        const driver = req.driverId ? store.drivers.find((d) => d.driverId === Number(req.driverId)) || null : null;

        const createdDate = req.createdDate || new Date().toISOString().slice(0, 19);
        if (new Date(req.expectedDeliveryDate).getTime() < new Date(createdDate).getTime()) {
          throw new Error('Expected delivery date cannot be before created date.');
        }

        const shipmentId = store.nextIds.shipment++;
        const created: Shipment = {
          shipmentId,
          trackingNumber,
          customer,
          driver,
          originHub,
          destinationAddress: req.destinationAddress,
          destinationCity: req.destinationCity,
          createdDate,
          expectedDeliveryDate: req.expectedDeliveryDate,
          shipmentStatus: req.shipmentStatus || 'CREATED',
          weight: Number(req.weight)
        };
        store.shipments.unshift(created);
        store.events.push({
          eventId: store.nextIds.event++,
          shipmentId,
          eventDateTime: createdDate,
          eventStatus: 'CREATED',
          hub: originHub,
          remarks: `Shipment registered and label generated at ${originHub.hubName}`,
          updatedBy: 'System_Coordinator'
        });
        this.saveStore(store);
        return created;
      }
    );
  }

  updateShipment(id: number, req: ShipmentRequest): Observable<Shipment> {
    return this.withStaticFallback(
      this.http.put<Shipment>(`${this.baseUrl}/shipments/${id}`, req),
      () => {
        const store = this.getStore();
        const existing = store.shipments.find((s) => s.shipmentId === id);
        if (!existing) throw new Error(`Shipment not found with id: ${id}`);

        if (req.customerId) {
          const cust = store.customers.find((c) => c.customerId === Number(req.customerId));
          if (cust) existing.customer = cust;
        }
        if (req.originHubId) {
          const hub = store.hubs.find((h) => h.hubId === Number(req.originHubId));
          if (hub) existing.originHub = hub;
        }
        existing.driver = req.driverId ? store.drivers.find((d) => d.driverId === Number(req.driverId)) || null : null;
        if (req.destinationAddress) existing.destinationAddress = req.destinationAddress;
        if (req.destinationCity) existing.destinationCity = req.destinationCity;
        if (req.weight) existing.weight = Number(req.weight);
        if (req.expectedDeliveryDate) {
          if (new Date(req.expectedDeliveryDate).getTime() < new Date(existing.createdDate).getTime()) {
            throw new Error('Expected delivery date cannot be before created date.');
          }
          existing.expectedDeliveryDate = req.expectedDeliveryDate;
        }
        if (req.shipmentStatus) existing.shipmentStatus = req.shipmentStatus;

        this.saveStore(store);
        return existing;
      }
    );
  }

  deleteShipment(id: number): Observable<any> {
    return this.withStaticFallback(
      this.http.delete(`${this.baseUrl}/shipments/${id}`),
      () => {
        const store = this.getStore();
        const ship = store.shipments.find((s) => s.shipmentId === id);
        if (!ship) throw new Error(`Shipment not found with id: ${id}`);
        const eventCount = store.events.filter((e) => e.shipmentId === id).length;
        if (eventCount > 1 || ship.shipmentStatus !== 'CREATED') {
          throw new Error(
            `Cannot delete shipment ${ship.trackingNumber} because it has ${eventCount} recorded tracking events. Deletion prohibited for audit integrity.`
          );
        }
        store.events = store.events.filter((e) => e.shipmentId !== id);
        store.shipments = store.shipments.filter((s) => s.shipmentId !== id);
        this.saveStore(store);
        return { message: 'Shipment deleted successfully.' };
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Tracking Event Endpoints
  // ---------------------------------------------------------------------------
  getTrackingEvents(shipmentId?: number): Observable<TrackingEvent[]> {
    let url = `${this.baseUrl}/tracking-events`;
    if (shipmentId) {
      url += `?shipmentId=${shipmentId}`;
    }
    return this.withStaticFallback(
      this.http.get<TrackingEvent[]>(url),
      () => {
        const events = this.getStore().events;
        return shipmentId ? events.filter((e) => e.shipmentId === shipmentId) : events;
      }
    );
  }

  recordTrackingEvent(event: TrackingEventRequest): Observable<TrackingEvent> {
    return this.withStaticFallback(
      this.http.post<TrackingEvent>(`${this.baseUrl}/tracking-events`, event),
      () => {
        const store = this.getStore();
        const shipment = store.shipments.find((s) => s.shipmentId === Number(event.shipmentId));
        if (!shipment) throw new Error(`Shipment not found with id: ${event.shipmentId}`);
        const hub = event.hubId ? store.hubs.find((h) => h.hubId === Number(event.hubId)) : shipment.originHub;

        const savedEvent: TrackingEvent & { shipmentId: number } = {
          eventId: store.nextIds.event++,
          shipmentId: shipment.shipmentId!,
          eventDateTime: new Date().toISOString().slice(0, 19),
          eventStatus: event.eventStatus,
          hub: hub || shipment.originHub,
          remarks: event.remarks,
          updatedBy: event.updatedBy || 'Operator'
        };
        store.events.push(savedEvent);

        if (event.eventStatus === 'ARRIVED_AT_HUB') {
          shipment.shipmentStatus = 'IN_TRANSIT';
        } else if (event.eventStatus === 'EXCEPTION') {
          shipment.shipmentStatus = 'DELAYED';
        } else {
          shipment.shipmentStatus = event.eventStatus;
        }

        if (shipment.driver?.driverId) {
          const drv = store.drivers.find((d) => d.driverId === shipment.driver!.driverId);
          if (drv) {
            if (event.eventStatus === 'DELIVERED') {
              drv.availabilityStatus = 'AVAILABLE';
            } else if (event.eventStatus === 'OUT_FOR_DELIVERY') {
              drv.availabilityStatus = 'ON_DUTY';
            }
            shipment.driver = drv;
          }
        }

        this.saveStore(store);
        return savedEvent;
      }
    );
  }

  updateTrackingEvent(id: number, remarks: string, updatedBy: string): Observable<TrackingEvent> {
    return this.withStaticFallback(
      this.http.put<TrackingEvent>(`${this.baseUrl}/tracking-events/${id}`, { remarks, updatedBy }),
      () => {
        const store = this.getStore();
        const ev = store.events.find((e) => e.eventId === id);
        if (!ev) throw new Error(`Tracking event not found with id: ${id}`);
        if (!remarks || !remarks.trim()) {
          throw new Error('Event correction requires an explicit explanation in remarks.');
        }
        ev.remarks = remarks;
        ev.updatedBy = updatedBy || 'Supervisor_Correction';
        this.saveStore(store);
        return ev;
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Dashboard Metrics
  // ---------------------------------------------------------------------------
  getDashboardStats(): Observable<DashboardStats> {
    return this.withStaticFallback(
      this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`),
      () => {
        const store = this.getStore();
        const countStatus = (st: string) => store.shipments.filter((s) => s.shipmentStatus === st).length;
        const overdueCount = store.shipments.filter((s) => this.isShipmentOverdue(s)).length;
        return {
          totalShipments: store.shipments.length,
          inTransitCount: countStatus('IN_TRANSIT'),
          outForDeliveryCount: countStatus('OUT_FOR_DELIVERY'),
          deliveredCount: countStatus('DELIVERED'),
          delayedCount: overdueCount,
          pendingCount: countStatus('CREATED'),
          totalCustomers: store.customers.length,
          totalDrivers: store.drivers.length,
          availableDrivers: store.drivers.filter((d) => d.availabilityStatus === 'AVAILABLE').length,
          totalHubs: store.hubs.length,
          statusBreakdown: {
            CREATED: countStatus('CREATED'),
            PICKED_UP: countStatus('PICKED_UP'),
            IN_TRANSIT: countStatus('IN_TRANSIT'),
            OUT_FOR_DELIVERY: countStatus('OUT_FOR_DELIVERY'),
            DELIVERED: countStatus('DELIVERED'),
            DELAYED: overdueCount
          }
        };
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Centralized Error Handler
  // ---------------------------------------------------------------------------
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.error && error.error.fieldErrors) {
      errorMessage = Object.values(error.error.fieldErrors).join(', ');
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}
