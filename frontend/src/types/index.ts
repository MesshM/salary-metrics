export interface Debt {
  id: number;
  name: string;
  entity: string;
  total_installments: number;
  paid_installments: number;
  total_debt: number;
  installment_value: number;
  payment_day: number;
  start_date: string;
  is_active: boolean;
  total_with_interest: number;
  total_interest: number;
  remaining_installments: number;
  remaining_amount: number;
  estimated_end_date: string;
}

export interface DebtCreate {
  name: string;
  entity: string;
  total_installments: number;
  total_debt: number;
  installment_value: number;
  payment_day: number;
  start_date: string;
}

export interface DebtUpdate {
  name?: string;
  entity?: string;
  total_installments?: number;
  paid_installments?: number;
  total_debt?: number;
  installment_value?: number;
  payment_day?: number;
}

export type ServiceType = 'electricity' | 'water' | 'gas' | 'internet' | 'cellphone' | 'rent';

export interface Service {
  id: number;
  service_type: ServiceType;
  name: string;
  average_value: number;
  is_bimonthly: boolean;
  payment_day: number;
  is_active: boolean;
  monthly_equivalent: number;
}

export interface ServiceCreate {
  service_type: ServiceType;
  name: string;
  average_value: number;
  is_bimonthly?: boolean;
  payment_day?: number;
}

export type PaymentFrequency = 'monthly' | 'biweekly';

export interface Payroll {
  id: number;
  gross_salary: number;
  include_transport_subsidy: boolean;
  transport_subsidy: number;
  payment_frequency: PaymentFrequency;
  is_active: boolean;
  total_with_subsidy: number;
  health_deduction: number;
  pension_deduction: number;
  total_deductions: number;
  net_salary: number;
  per_payment: number;
}

export interface PayrollCreate {
  gross_salary: number;
  include_transport_subsidy: boolean;
  payment_frequency: PaymentFrequency;
}

export interface DebtDetail {
  id: number;
  name: string;
  entity: string;
  monthly_payment: number;
  payment_day: number;
  remaining: number;
}

export interface ServiceDetail {
  id: number;
  name: string;
  type: string;
  value: number;
  is_bimonthly: boolean;
  payment_day: number;
  monthly_equivalent: number;
}

export interface Metrics {
  net_salary: number;
  per_payment: number;
  payment_frequency: PaymentFrequency;
  total_monthly_debts: number;
  total_monthly_services: number;
  total_monthly_expenses: number;
  monthly_available: number;
  per_payment_available: number;
  debts_detail: DebtDetail[];
  services_detail: ServiceDetail[];
  payment_suggestions: string[];
}
