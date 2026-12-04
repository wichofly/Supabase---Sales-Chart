export type SalesMetric = {
  name: string;
  sum: number;
};

export type UserSalesMetrics = {
  id: string;
  name: string;
  account_type: 'admin' | 'rep';
};
