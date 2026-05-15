export interface CommissionSearchParameter {
  page?: number;
  pageSize?: number;
  orderBy?: string;
  isDesc?: boolean;
  customerName?: string;
  brokerName?: string;
  brokerId?: number;
  companyName?: string;
  propertyName?: string;
}
