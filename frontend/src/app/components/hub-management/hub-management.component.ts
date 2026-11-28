import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Hub } from '../../models/hub.model';

@Component({
  selector: 'app-hub-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hub-management.component.html',
  styleUrls: []
})
export class HubManagementComponent implements OnInit {

  hubs: Hub[] = [];
  filteredHubs: Hub[] = [];
  searchTerm: string = '';

  isEditing: boolean = false;
  editingId: number | null = null;
  formData: Hub = {
    hubCode: '',
    hubName: '',
    city: '',
    address: '',
    contactNumber: ''
  };

  showModal: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadHubs();
  }

  loadHubs(): void {
    this.apiService.getHubs().subscribe({
      next: (data) => {
        this.hubs = data;
        this.applyFilter();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error loading hubs';
      }
    });
  }

  applyFilter(): void {
    this.filteredHubs = this.hubs.filter(h => {
      return !this.searchTerm ||
        h.hubName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        h.hubCode.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        h.city.toLowerCase().includes(this.searchTerm.toLowerCase());
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.formData = {
      hubCode: 'HUB-IND-' + Math.floor(10 + Math.random() * 90),
      hubName: '',
      city: '',
      address: '',
      contactNumber: ''
    };
    this.showModal = true;
    this.clearAlerts();
  }

  openEditModal(hub: Hub): void {
    this.isEditing = true;
    this.editingId = hub.hubId || null;
    this.formData = { ...hub };
    this.showModal = true;
    this.clearAlerts();
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveHub(): void {
    this.clearAlerts();
    if (!this.formData.hubName || !this.formData.city || !this.formData.address || !this.formData.contactNumber) {
      this.errorMessage = 'Please complete all hub fields.';
      return;
    }

    if (this.isEditing && this.editingId) {
      this.apiService.updateHub(this.editingId, this.formData).subscribe({
        next: () => {
          this.successMessage = 'Hub updated successfully!';
          this.closeModal();
          this.loadHubs();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to update hub.';
        }
      });
    } else {
      this.apiService.createHub(this.formData).subscribe({
        next: () => {
          this.successMessage = 'Hub registered successfully!';
          this.closeModal();
          this.loadHubs();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to register hub.';
        }
      });
    }
  }

  deleteHub(id?: number): void {
    if (!id) return;
    if (confirm('Are you sure you want to delete this delivery hub?')) {
      this.clearAlerts();
      this.apiService.deleteHub(id).subscribe({
        next: () => {
          this.successMessage = 'Hub deleted successfully.';
          this.loadHubs();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to delete hub.';
        }
      });
    }
  }

  clearAlerts(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
