import { Customer } from './customer.model';
import { Driver } from './driver.model';
import { Hub } from './hub.model';

export interface Shipment {
  shipmentId?: number;
  trackingNumber: string;
  customer: Customer;
  driver?: Driver | null;
  originHub: Hub;
  destinationAddress: string;
  destinationCity: string;
  createdDate: string;
  expectedDeliveryDate: string;
  shipmentStatus: 'CREATED' | 'PICKED_UP' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'DELAYED' | 'CANCELLED' | string;
  weight: number;
  updatedAt?: string;
}

export interface ShipmentRequest {
  trackingNumber?: string;
  customerId: number;
  driverId?: number | null;
  originHubId: number;
  destinationAddress: string;
  destinationCity: string;
  createdDate?: string;
  expectedDeliveryDate: string;
  shipmentStatus?: string;
  weight: number;
}
