import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DashboardStats } from '../../models/dashboard.model';
import { Shipment } from '../../models/shipment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: []
})
export class DashboardComponent implements OnInit {

  stats: DashboardStats | null = null;
  overdueShipments: Shipment[] = [];
  recentShipments: Shipment[] = [];
  loading: boolean = true;
  errorMessage: string = '';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.apiService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to connect to backend server. Make sure Spring Boot is running on port 8080.';
        this.loading = false;
      }
    });

    this.apiService.getOverdueShipments().subscribe({
      next: (data) => {
        this.overdueShipments = data;
      },
      error: (err) => {
        console.error('Error loading overdue shipments:', err);
      }
    });

    this.apiService.getShipments().subscribe({
      next: (data) => {
        // Take most recent 5 shipments
        this.recentShipments = data.slice(0, 6);
      },
      error: (err) => {
        console.error('Error loading recent shipments:', err);
      }
    });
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
}
