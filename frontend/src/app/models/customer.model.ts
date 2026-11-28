export interface Customer {
  customerId?: number;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  customerType: 'RETAIL' | 'CORPORATE' | 'ENTERPRISE' | string;
  createdAt?: string;
}
