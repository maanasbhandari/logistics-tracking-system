import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Driver } from '../../models/driver.model';

@Component({
  selector: 'app-driver-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './driver-management.component.html',
  styleUrls: []
})
export class DriverManagementComponent implements OnInit {

  drivers: Driver[] = [];
  filteredDrivers: Driver[] = [];
  searchTerm: string = '';
  statusFilter: string = 'ALL';

  isEditing: boolean = false;
  editingId: number | null = null;
  formData: Driver = {
    driverCode: '',
    fullName: '',
    phone: '',
    licenceNumber: '',
    availabilityStatus: 'AVAILABLE'
  };

  showModal: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.apiService.getDrivers().subscribe({
      next: (data) => {
        this.drivers = data;
        this.applyFilter();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error loading drivers';
      }
    });
  }

  applyFilter(): void {
    this.filteredDrivers = this.drivers.filter(d => {
      const matchSearch = !this.searchTerm ||
        d.fullName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        d.driverCode.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        d.licenceNumber.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchStatus = this.statusFilter === 'ALL' || d.availabilityStatus === this.statusFilter;
      return matchSearch && matchStatus;
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.formData = {
      driverCode: 'DRV-' + Math.floor(200 + Math.random() * 800),
      fullName: '',
      phone: '',
      licenceNumber: '',
      availabilityStatus: 'AVAILABLE'
    };
    this.showModal = true;
    this.clearAlerts();
  }

  openEditModal(driver: Driver): void {
    this.isEditing = true;
    this.editingId = driver.driverId || null;
    this.formData = { ...driver };
    this.showModal = true;
    this.clearAlerts();
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveDriver(): void {
    this.clearAlerts();
    if (!this.formData.fullName || !this.formData.phone || !this.formData.licenceNumber) {
      this.errorMessage = 'Please provide full name, phone number, and licence number.';
      return;
    }

    if (this.isEditing && this.editingId) {
      this.apiService.updateDriver(this.editingId, this.formData).subscribe({
        next: () => {
          this.successMessage = 'Driver updated successfully!';
          this.closeModal();
          this.loadDrivers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to update driver.';
        }
      });
    } else {
      this.apiService.createDriver(this.formData).subscribe({
        next: () => {
          this.successMessage = 'Driver registered successfully!';
          this.closeModal();
          this.loadDrivers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to register driver.';
        }
      });
    }
  }

  deleteDriver(id?: number): void {
    if (!id) return;
    if (confirm('Are you sure you want to delete this driver?')) {
      this.clearAlerts();
      this.apiService.deleteDriver(id).subscribe({
        next: () => {
          this.successMessage = 'Driver deleted successfully.';
          this.loadDrivers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to delete driver.';
        }
      });
    }
  }

  clearAlerts(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
