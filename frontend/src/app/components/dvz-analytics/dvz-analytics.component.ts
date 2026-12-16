import { Component, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

declare const Plotly: any;

interface AnalyticsRecord {
  trackingNumber: string;
  customerType: string;
  originHub: string;
  destinationCity: string;
  createdDate: string;
  shipmentStatus: string;
  weight: number;
  transitHours: number;
  isOverdue: boolean;
}

@Component({
  selector: 'app-dvz-analytics',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dvz-analytics.component.html'
})
export class DvzAnalyticsComponent implements OnInit, AfterViewInit {
  dataMode: 'full' | 'live' = 'full';
  liveCount = 0;
  totalDisplayed = 0;
  backendConnected = false;

  private readonly sampleDataset: AnalyticsRecord[] = [
    { trackingNumber: 'TRK-2026-9001', customerType: 'ENTERPRISE', originHub: 'HUB-BLR-01', destinationCity: 'Mumbai', createdDate: '2026-11-20', shipmentStatus: 'DELIVERED', weight: 45.5, transitHours: 78, isOverdue: false },
    { trackingNumber: 'TRK-2026-9002', customerType: 'CORPORATE', originHub: 'HUB-BLR-01', destinationCity: 'Delhi', createdDate: '2026-11-24', shipmentStatus: 'IN_TRANSIT', weight: 12.8, transitHours: 64, isOverdue: false },
    { trackingNumber: 'TRK-2026-9003', customerType: 'RETAIL', originHub: 'HUB-BOM-01', destinationCity: 'Mumbai', createdDate: '2026-11-25', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 3.2, transitHours: 22, isOverdue: false },
    { trackingNumber: 'TRK-2026-9004', customerType: 'ENTERPRISE', originHub: 'HUB-DEL-01', destinationCity: 'Delhi', createdDate: '2026-11-18', shipmentStatus: 'DELAYED', weight: 180.0, transitHours: 145, isOverdue: true },
    { trackingNumber: 'TRK-2026-9005', customerType: 'RETAIL', originHub: 'HUB-BLR-01', destinationCity: 'Bengaluru', createdDate: '2026-11-26', shipmentStatus: 'CREATED', weight: 1.5, transitHours: 4, isOverdue: false },
    { trackingNumber: 'TRK-2026-9006', customerType: 'ENTERPRISE', originHub: 'HUB-BOM-01', destinationCity: 'Bengaluru', createdDate: '2026-11-19', shipmentStatus: 'DELIVERED', weight: 92.4, transitHours: 68, isOverdue: false },
    { trackingNumber: 'TRK-2026-9007', customerType: 'CORPORATE', originHub: 'HUB-HYD-01', destinationCity: 'Chennai', createdDate: '2026-11-19', shipmentStatus: 'DELIVERED', weight: 34.0, transitHours: 46, isOverdue: false },
    { trackingNumber: 'TRK-2026-9008', customerType: 'RETAIL', originHub: 'HUB-MAA-01', destinationCity: 'Hyderabad', createdDate: '2026-11-20', shipmentStatus: 'DELIVERED', weight: 6.4, transitHours: 38, isOverdue: false },
    { trackingNumber: 'TRK-2026-9009', customerType: 'ENTERPRISE', originHub: 'HUB-BLR-01', destinationCity: 'Delhi', createdDate: '2026-11-21', shipmentStatus: 'IN_TRANSIT', weight: 138.2, transitHours: 72, isOverdue: false },
    { trackingNumber: 'TRK-2026-9010', customerType: 'CORPORATE', originHub: 'HUB-DEL-01', destinationCity: 'Mumbai', createdDate: '2026-11-21', shipmentStatus: 'DELAYED', weight: 61.5, transitHours: 118, isOverdue: true },
    { trackingNumber: 'TRK-2026-9011', customerType: 'RETAIL', originHub: 'HUB-HYD-01', destinationCity: 'Bengaluru', createdDate: '2026-11-22', shipmentStatus: 'DELIVERED', weight: 8.9, transitHours: 29, isOverdue: false },
    { trackingNumber: 'TRK-2026-9012', customerType: 'ENTERPRISE', originHub: 'HUB-BOM-01', destinationCity: 'Delhi', createdDate: '2026-11-22', shipmentStatus: 'IN_TRANSIT', weight: 154.0, transitHours: 84, isOverdue: false },
    { trackingNumber: 'TRK-2026-9013', customerType: 'CORPORATE', originHub: 'HUB-MAA-01', destinationCity: 'Bengaluru', createdDate: '2026-11-22', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 27.6, transitHours: 31, isOverdue: false },
    { trackingNumber: 'TRK-2026-9014', customerType: 'RETAIL', originHub: 'HUB-BLR-01', destinationCity: 'Hyderabad', createdDate: '2026-11-23', shipmentStatus: 'DELIVERED', weight: 4.8, transitHours: 26, isOverdue: false },
    { trackingNumber: 'TRK-2026-9015', customerType: 'ENTERPRISE', originHub: 'HUB-DEL-01', destinationCity: 'Chennai', createdDate: '2026-11-23', shipmentStatus: 'DELAYED', weight: 165.3, transitHours: 132, isOverdue: true },
    { trackingNumber: 'TRK-2026-9016', customerType: 'CORPORATE', originHub: 'HUB-BOM-01', destinationCity: 'Hyderabad', createdDate: '2026-11-24', shipmentStatus: 'IN_TRANSIT', weight: 42.1, transitHours: 55, isOverdue: false },
    { trackingNumber: 'TRK-2026-9017', customerType: 'RETAIL', originHub: 'HUB-HYD-01', destinationCity: 'Mumbai', createdDate: '2026-11-24', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 11.2, transitHours: 34, isOverdue: false },
    { trackingNumber: 'TRK-2026-9018', customerType: 'ENTERPRISE', originHub: 'HUB-BLR-01', destinationCity: 'Chennai', createdDate: '2026-11-24', shipmentStatus: 'DELIVERED', weight: 88.7, transitHours: 41, isOverdue: false },
    { trackingNumber: 'TRK-2026-9019', customerType: 'CORPORATE', originHub: 'HUB-MAA-01', destinationCity: 'Mumbai', createdDate: '2026-11-25', shipmentStatus: 'IN_TRANSIT', weight: 53.0, transitHours: 49, isOverdue: false },
    { trackingNumber: 'TRK-2026-9020', customerType: 'RETAIL', originHub: 'HUB-DEL-01', destinationCity: 'Bengaluru', createdDate: '2026-11-25', shipmentStatus: 'CREATED', weight: 2.7, transitHours: 8, isOverdue: false },
    { trackingNumber: 'TRK-2026-9021', customerType: 'ENTERPRISE', originHub: 'HUB-HYD-01', destinationCity: 'Delhi', createdDate: '2026-11-25', shipmentStatus: 'DELAYED', weight: 144.8, transitHours: 126, isOverdue: true },
    { trackingNumber: 'TRK-2026-9022', customerType: 'CORPORATE', originHub: 'HUB-BLR-01', destinationCity: 'Mumbai', createdDate: '2026-11-26', shipmentStatus: 'OUT_FOR_DELIVERY', weight: 37.5, transitHours: 28, isOverdue: false },
    { trackingNumber: 'TRK-2026-9023', customerType: 'RETAIL', originHub: 'HUB-BOM-01', destinationCity: 'Chennai', createdDate: '2026-11-26', shipmentStatus: 'DELIVERED', weight: 5.1, transitHours: 35, isOverdue: false },
    { trackingNumber: 'TRK-2026-9024', customerType: 'ENTERPRISE', originHub: 'HUB-MAA-01', destinationCity: 'Delhi', createdDate: '2026-11-26', shipmentStatus: 'CREATED', weight: 112.0, transitHours: 10, isOverdue: false }
  ];

  private liveRecords: AnalyticsRecord[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getShipments().subscribe({
      next: (shipments) => {
        this.backendConnected = true;
        this.liveRecords = shipments.map((s) => {
          const created = s.createdDate ? s.createdDate.substring(0, 10) : '2026-11-25';
          const expectedMs = s.expectedDeliveryDate ? new Date(s.expectedDeliveryDate).getTime() : Date.now();
          const createdMs = s.createdDate ? new Date(s.createdDate).getTime() : Date.now() - 86400000;
          const hours = Math.max(4, Math.round(Math.abs(expectedMs - createdMs) / 3600000));
          return {
            trackingNumber: s.trackingNumber,
            customerType: (s.customer?.customerType || 'CORPORATE').toUpperCase(),
            originHub: s.originHub?.hubCode || 'HUB-BLR-01',
            destinationCity: s.destinationCity || 'Bengaluru',
            createdDate: created,
            shipmentStatus: s.shipmentStatus,
            weight: Number(s.weight || 10),
            transitHours: hours,
            isOverdue: s.shipmentStatus === 'DELAYED'
          };
        });
        this.liveCount = this.liveRecords.length;
        this.renderAllCharts();
      },
      error: () => {
        this.backendConnected = false;
        this.renderAllCharts();
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.renderAllCharts(), 150);
  }

  switchMode(mode: 'full' | 'live'): void {
    this.dataMode = mode;
    this.renderAllCharts();
  }

  private getActiveData(): AnalyticsRecord[] {
    if (this.dataMode === 'live' && this.liveRecords.length > 0) {
      return this.liveRecords;
    }
    const existingTrks = new Set(this.liveRecords.map((r) => r.trackingNumber));
    const merged = [
      ...this.liveRecords,
      ...this.sampleDataset.filter((r) => !existingTrks.has(r.trackingNumber))
    ];
    return merged;
  }

  renderAllCharts(): void {
    if (typeof Plotly === 'undefined') {
      return;
    }
    const data = this.getActiveData();
    this.totalDisplayed = data.length;
    const cfg = { responsive: true, displayModeBar: false };

    // 1. PIE CHART: Shipment Status Distribution
    const statusMap: Record<string, number> = {};
    data.forEach((d) => (statusMap[d.shipmentStatus] = (statusMap[d.shipmentStatus] || 0) + 1));
    Plotly.newPlot('chartPie', [{
      type: 'pie',
      labels: Object.keys(statusMap),
      values: Object.values(statusMap),
      hole: 0.35,
      marker: { colors: ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#64748b'] }
    }], { margin: { t: 20, b: 20, l: 20, r: 20 }, height: 320 }, cfg);

    // 2. BAR CHART: Total Shipments per Origin Hub
    const hubMap: Record<string, number> = {};
    data.forEach((d) => (hubMap[d.originHub] = (hubMap[d.originHub] || 0) + 1));
    Plotly.newPlot('chartBar', [{
      type: 'bar',
      x: Object.keys(hubMap),
      y: Object.values(hubMap),
      marker: { color: '#0f4c81' }
    }], {
      margin: { t: 20, b: 45, l: 45, r: 20 },
      height: 320,
      xaxis: { title: 'Origin Hub' },
      yaxis: { title: 'Shipments' }
    }, cfg);

    // 3. LINE CHART: Daily Dispatch Trend
    const dateMap: Record<string, number> = {};
    data.forEach((d) => (dateMap[d.createdDate] = (dateMap[d.createdDate] || 0) + 1));
    const sortedDates = Object.keys(dateMap).sort();
    Plotly.newPlot('chartLine', [{
      type: 'scatter',
      mode: 'lines+markers',
      x: sortedDates,
      y: sortedDates.map((dt) => dateMap[dt]),
      line: { color: '#2563eb', width: 3 },
      marker: { size: 8, color: '#f97316' }
    }], {
      margin: { t: 20, b: 50, l: 45, r: 20 },
      height: 320,
      xaxis: { title: 'Dispatch Date' },
      yaxis: { title: 'Daily Consignments' }
    }, cfg);

    // 4. HISTOGRAM: Cargo Weight Frequency Distribution
    Plotly.newPlot('chartHist', [{
      type: 'histogram',
      x: data.map((d) => d.weight),
      nbinsx: 12,
      marker: { color: '#0284c7', line: { color: '#ffffff', width: 1 } }
    }], {
      margin: { t: 20, b: 45, l: 45, r: 20 },
      height: 320,
      xaxis: { title: 'Cargo Weight (kg)' },
      yaxis: { title: 'Frequency' }
    }, cfg);

    // 5. VIOLIN PLOT: Cargo Weight by Customer Segment
    const segments = ['ENTERPRISE', 'CORPORATE', 'RETAIL'];
    const violinColors: Record<string, string> = { ENTERPRISE: '#0f4c81', CORPORATE: '#f59e0b', RETAIL: '#10b981' };
    const violinTraces = segments
      .filter((seg) => data.some((d) => d.customerType === seg))
      .map((seg) => ({
        type: 'violin',
        y: data.filter((d) => d.customerType === seg).map((d) => d.weight),
        name: seg,
        box: { visible: true },
        meanline: { visible: true },
        line: { color: violinColors[seg] }
      }));
    Plotly.newPlot('chartViolin', violinTraces, {
      margin: { t: 20, b: 40, l: 50, r: 20 },
      height: 320,
      yaxis: { title: 'Cargo Weight (kg)' }
    }, cfg);

    // 6. BOX PLOT: Transit Hours Spread by Status
    const statuses = ['CREATED', 'OUT_FOR_DELIVERY', 'IN_TRANSIT', 'DELIVERED', 'DELAYED'];
    const boxTraces = statuses
      .filter((st) => data.some((d) => d.shipmentStatus === st))
      .map((st) => ({
        type: 'box',
        y: data.filter((d) => d.shipmentStatus === st).map((d) => d.transitHours),
        name: st,
        boxpoints: 'all',
        jitter: 0.3
      }));
    Plotly.newPlot('chartBox', boxTraces, {
      margin: { t: 20, b: 50, l: 50, r: 20 },
      height: 320,
      yaxis: { title: 'Transit Duration (Hours)' }
    }, cfg);

    // 7. STACKED BAR CHART: Destination City Load by Status
    const cities = Array.from(new Set(data.map((d) => d.destinationCity)));
    const stackedTraces = statuses.map((st) => ({
      type: 'bar',
      name: st,
      x: cities,
      y: cities.map((c) => data.filter((d) => d.destinationCity === c && d.shipmentStatus === st).length)
    }));
    Plotly.newPlot('chartStackedBar', stackedTraces, {
      barmode: 'stack',
      margin: { t: 20, b: 45, l: 45, r: 20 },
      height: 320,
      xaxis: { title: 'Destination City' },
      yaxis: { title: 'Consignments' }
    }, cfg);

    // 8. SCATTER PLOT: Weight vs Transit Hours (On-Time vs Overdue)
    const onTime = data.filter((d) => !d.isOverdue);
    const overdue = data.filter((d) => d.isOverdue);
    Plotly.newPlot('chartScatter', [
      {
        type: 'scatter',
        mode: 'markers',
        name: 'On-Time / Active',
        x: onTime.map((d) => d.weight),
        y: onTime.map((d) => d.transitHours),
        text: onTime.map((d) => `${d.trackingNumber} (${d.customerType})`),
        marker: { size: 10, color: '#0284c7', opacity: 0.85 }
      },
      {
        type: 'scatter',
        mode: 'markers',
        name: 'Overdue / Delayed',
        x: overdue.map((d) => d.weight),
        y: overdue.map((d) => d.transitHours),
        text: overdue.map((d) => `${d.trackingNumber} (${d.customerType})`),
        marker: { size: 13, color: '#dc2626', symbol: 'diamond' }
      }
    ], {
      margin: { t: 20, b: 45, l: 50, r: 20 },
      height: 320,
      xaxis: { title: 'Cargo Weight (kg)' },
      yaxis: { title: 'Transit Duration (Hours)' }
    }, cfg);
  }
}
