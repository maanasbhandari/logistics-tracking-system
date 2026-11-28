export interface DashboardStats {
  totalShipments: number;
  inTransitCount: number;
  outForDeliveryCount: number;
  deliveredCount: number;
  delayedCount: number;
  pendingCount: number;
  totalCustomers: number;
  totalDrivers: number;
  availableDrivers: number;
  totalHubs: number;
  statusBreakdown: { [key: string]: number };
}
