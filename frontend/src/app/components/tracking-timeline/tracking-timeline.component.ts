import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ShipmentTimeline, TrackingEventRequest } from '../../models/tracking-event.model';
import { Hub } from '../../models/hub.model';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './tracking-timeline.component.html',
  styleUrls: []
})
export class TrackingTimelineComponent implements OnInit {

  trackingNumber: string = '';
  timelineData: ShipmentTimeline | null = null;
  hubs: Hub[] = [];
  loading: boolean = true;
  errorMessage: string = '';
  successMessage: string = '';

  // New Event Form State
  showAddEventModal: boolean = false;
  newEventData: TrackingEventRequest = {
    shipmentId: 0,
    eventStatus: 'IN_TRANSIT',
    hubId: null,
    remarks: '',
    updatedBy: 'Supervisor_Staff'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const trk = params.get('trackingNumber');
      if (trk) {
        this.trackingNumber = trk;
        this.loadTimeline();
      }
    });

    this.apiService.getHubs().subscribe(res => this.hubs = res);
  }

  loadTimeline(): void {
    this.loading = true;
    this.errorMessage = '';
    this.apiService.getShipmentTimeline(this.trackingNumber).subscribe({
      next: (data) => {
        this.timelineData = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.message || 'Could not find shipment with tracking number: ' + this.trackingNumber;
        this.loading = false;
      }
    });
  }

  openAddEventModal(): void {
    if (!this.timelineData || !this.timelineData.shipment.shipmentId) return;

    this.newEventData = {
      shipmentId: this.timelineData.shipment.shipmentId,
      eventStatus: 'IN_TRANSIT',
      hubId: this.timelineData.shipment.originHub.hubId,
      remarks: '',
      updatedBy: 'Hub_Operator'
    };
    this.showAddEventModal = true;
    this.clearAlerts();
  }

  closeAddEventModal(): void {
    this.showAddEventModal = false;
  }

  recordEvent(): void {
    this.clearAlerts();
    if (!this.newEventData.eventStatus || !this.newEventData.updatedBy) {
      this.errorMessage = 'Please provide event status and operator name.';
      return;
    }

    this.apiService.recordTrackingEvent(this.newEventData).subscribe({
      next: (savedEvent) => {
        this.successMessage = 'Milestone recorded! Shipment status synchronized to: ' + savedEvent.eventStatus;
        this.closeAddEventModal();
        this.loadTimeline();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to record tracking milestone.';
      }
    });
  }

  getStatusBadgeClass(status?: string): string {
    switch (status?.toUpperCase()) {
      case 'CREATED': return 'badge-status-created';
      case 'PICKED_UP': return 'badge-status-picked_up';
      case 'IN_TRANSIT': return 'badge-status-in_transit';
      case 'OUT_FOR_DELIVERY': return 'badge-status-out_for_delivery';
      case 'DELIVERED': return 'badge-status-delivered';
      case 'DELAYED': return 'badge-status-delayed';
      case 'EXCEPTION': return 'badge-status-delayed';
      case 'CANCELLED': return 'badge-status-cancelled';
      default: return 'bg-secondary text-white';
    }
  }

  isStepCompleted(step: string): boolean {
    if (!this.timelineData) return false;
    const current = this.timelineData.shipment.shipmentStatus;
    const order = ['CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    const currentIndex = order.indexOf(current);
    const stepIndex = order.indexOf(step);
    return currentIndex >= stepIndex && currentIndex !== -1;
  }

  clearAlerts(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
