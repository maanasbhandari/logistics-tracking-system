import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Shipment, ShipmentRequest } from '../../models/shipment.model';
import { Customer } from '../../models/customer.model';
import { Driver } from '../../models/driver.model';
import { Hub } from '../../models/hub.model';

@Component({
  selector: 'app-shipment-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './shipment-management.component.html',
  styleUrls: []
})
export class ShipmentManagementComponent implements OnInit {

  shipments: Shipment[] = [];
  filteredShipments: Shipment[] = [];
  customers: Customer[] = [];
  drivers: Driver[] = [];
  hubs: Hub[] = [];

  // Filter criteria
  searchTerm: string = '';
  statusFilter: string = 'ALL';
  cityFilter: string = 'ALL';

  // Modal / Form state
  showModal: boolean = false;
  isEditing: boolean = false;
  editingId: number | null = null;

  formData: ShipmentRequest = {
    trackingNumber: '',
    customerId: 0,
    driverId: null,
    originHubId: 0,
    destinationAddress: '',
    destinationCity: '',
    expectedDeliveryDate: '',
    weight: 1.0,
    shipmentStatus: 'CREATED'
  };

  successMessage: string = '';
  errorMessage: string = '';

  constructor(private apiService: ApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.loadShipments();
    this.loadDropdownMasters();
  }

  loadShipments(): void {
    this.apiService.getShipments().subscribe({
      next: (data) => {
        this.shipments = data;
        this.applyFilters();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error loading shipments.';
      }
    });
  }

  loadDropdownMasters(): void {
    this.apiService.getCustomers().subscribe(res => this.customers = res);
    this.apiService.getDrivers().subscribe(res => this.drivers = res);
    this.apiService.getHubs().subscribe(res => this.hubs = res);
  }

  applyFilters(): void {
    this.filteredShipments = this.shipments.filter(s => {
      const matchSearch = !this.searchTerm ||
        s.trackingNumber.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        s.customer?.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        s.destinationCity.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchStatus = this.statusFilter === 'ALL' || s.shipmentStatus === this.statusFilter;
      const matchCity = this.cityFilter === 'ALL' || s.destinationCity.toLowerCase() === this.cityFilter.toLowerCase();
      return matchSearch && matchStatus && matchCity;
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.editingId = null;

    // Default expected delivery date: 3 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    const dateStr = defaultDate.toISOString().slice(0, 16);

    this.formData = {
      trackingNumber: 'TRK-2026-' + Math.floor(1000 + Math.random() * 9000),
      customerId: this.customers.length > 0 ? this.customers[0].customerId! : 0,
      driverId: null,
      originHubId: this.hubs.length > 0 ? this.hubs[0].hubId! : 0,
      destinationAddress: '',
      destinationCity: '',
      expectedDeliveryDate: dateStr,
      weight: 5.0,
      shipmentStatus: 'CREATED'
    };
    this.showModal = true;
    this.clearAlerts();
  }

  openEditModal(shipment: Shipment): void {
    this.isEditing = true;
    this.editingId = shipment.shipmentId || null;

    const expDate = shipment.expectedDeliveryDate ?
      new Date(shipment.expectedDeliveryDate).toISOString().slice(0, 16) : '';

    this.formData = {
      trackingNumber: shipment.trackingNumber,
      customerId: shipment.customer.customerId!,
      driverId: shipment.driver ? shipment.driver.driverId : null,
      originHubId: shipment.originHub.hubId!,
      destinationAddress: shipment.destinationAddress,
      destinationCity: shipment.destinationCity,
      expectedDeliveryDate: expDate,
      weight: shipment.weight,
      shipmentStatus: shipment.shipmentStatus
    };
    this.showModal = true;
    this.clearAlerts();
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveShipment(): void {
    this.clearAlerts();
    if (!this.formData.customerId || !this.formData.originHubId ||
        !this.formData.destinationAddress || !this.formData.destinationCity ||
        !this.formData.expectedDeliveryDate || this.formData.weight <= 0) {
      this.errorMessage = 'Please provide valid customer, hub, destination address, expected date, and positive weight.';
      return;
    }

    if (this.isEditing && this.editingId) {
      this.apiService.updateShipment(this.editingId, this.formData).subscribe({
        next: () => {
          this.successMessage = 'Shipment updated successfully!';
          this.closeModal();
          this.loadShipments();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to update shipment.';
        }
      });
    } else {
      this.apiService.createShipment(this.formData).subscribe({
        next: () => {
          this.successMessage = 'Shipment created and registered with initial tracking event!';
          this.closeModal();
          this.loadShipments();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to register shipment.';
        }
      });
    }
  }

  deleteShipment(id?: number): void {
    if (!id) return;
    if (confirm('Attempt deletion of this shipment? (System will verify tracking history constraint).')) {
      this.clearAlerts();
      this.apiService.deleteShipment(id).subscribe({
        next: () => {
          this.successMessage = 'Shipment deleted successfully.';
          this.loadShipments();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Deletion prohibited: ' + err.message;
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'CREATED': return 'badge-status-created';
      case 'PICKED_UP': return 'badge-status-picked_up';
      case 'IN_TRANSIT': return 'badge-status-in_transit';
      case 'OUT_FOR_DELIVERY': return 'badge-status-out_for_delivery';
      case 'DELIVERED': return 'badge-status-delivered';
      case 'DELAYED': return 'badge-status-delayed';
      case 'CANCELLED': return 'badge-status-cancelled';
      default: return 'bg-secondary text-white';
    }
  }

  clearAlerts(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
