import { Hub } from './hub.model';
import { Shipment } from './shipment.model';

export interface TrackingEvent {
  eventId?: number;
  shipment?: Shipment;
  eventDateTime: string;
  eventStatus: 'CREATED' | 'PICKED_UP' | 'IN_TRANSIT' | 'ARRIVED_AT_HUB' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'EXCEPTION' | string;
  hub?: Hub;
  remarks?: string;
  updatedBy: string;
}

export interface TrackingEventRequest {
  shipmentId: number;
  eventStatus: string;
  hubId?: number | null;
  remarks?: string;
  updatedBy: string;
}

export interface ShipmentTimeline {
  shipment: Shipment;
  events: TrackingEvent[];
  isOverdue: boolean;
}
