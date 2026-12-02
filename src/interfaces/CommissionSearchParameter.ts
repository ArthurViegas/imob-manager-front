export interface CommissionSearchParameter {
  page?: number;
  pageSize?: number;
  orderBy?: string;
  isDesc?: boolean;
  customerName?: string;
  brokerName?: string;
  brokerId?: string;
  companyName?: string;
  propertyName?: string;
  cityName?: string;
  startDate?: string;
  endDate?: string;
  saleId?: string;
}
