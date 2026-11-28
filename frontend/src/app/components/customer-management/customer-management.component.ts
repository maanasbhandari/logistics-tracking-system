import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Customer } from '../../models/customer.model';

@Component({
  selector: 'app-customer-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-management.component.html',
  styleUrls: []
})
export class CustomerManagementComponent implements OnInit {

  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  searchTerm: string = '';
  selectedType: string = 'ALL';

  // Form Model
  isEditing: boolean = false;
  editingId: number | null = null;
  formData: Customer = {
    customerCode: '',
    name: '',
    phone: '',
    email: '',
    customerType: 'RETAIL'
  };

  successMessage: string = '';
  errorMessage: string = '';
  showModal: boolean = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.apiService.getCustomers().subscribe({
      next: (data) => {
        this.customers = data;
        this.applyFilter();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error loading customers';
      }
    });
  }

  applyFilter(): void {
    this.filteredCustomers = this.customers.filter(c => {
      const matchSearch = !this.searchTerm ||
        c.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.customerCode.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchType = this.selectedType === 'ALL' || c.customerType === this.selectedType;
      return matchSearch && matchType;
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.formData = {
      customerCode: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
      name: '',
      phone: '',
      email: '',
      customerType: 'RETAIL'
    };
    this.showModal = true;
    this.clearAlerts();
  }

  openEditModal(customer: Customer): void {
    this.isEditing = true;
    this.editingId = customer.customerId || null;
    this.formData = { ...customer };
    this.showModal = true;
    this.clearAlerts();
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveCustomer(): void {
    this.clearAlerts();
    if (!this.formData.name || !this.formData.email || !this.formData.phone) {
      this.errorMessage = 'Please fill all mandatory fields.';
      return;
    }

    if (this.isEditing && this.editingId) {
      this.apiService.updateCustomer(this.editingId, this.formData).subscribe({
        next: (res) => {
          this.successMessage = 'Customer updated successfully!';
          this.closeModal();
          this.loadCustomers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to update customer.';
        }
      });
    } else {
      this.apiService.createCustomer(this.formData).subscribe({
        next: (res) => {
          this.successMessage = 'Customer registered successfully!';
          this.closeModal();
          this.loadCustomers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to register customer.';
        }
      });
    }
  }

  deleteCustomer(id?: number): void {
    if (!id) return;
    if (confirm('Are you sure you want to delete this customer?')) {
      this.clearAlerts();
      this.apiService.deleteCustomer(id).subscribe({
        next: () => {
          this.successMessage = 'Customer deleted successfully.';
          this.loadCustomers();
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to delete customer.';
        }
      });
    }
  }

  clearAlerts(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
