export interface Driver {
  driverId?: number;
  driverCode: string;
  fullName: string;
  phone: string;
  licenceNumber: string;
  availabilityStatus: 'AVAILABLE' | 'ON_DUTY' | 'OFF_DUTY' | string;
  createdAt?: string;
}
