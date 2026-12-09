export type EmploymentType = 'full_time' | 'part_time' | 'contractor';
export type PayType = 'hourly' | 'salary';
export type EmployeeStatus = 'active' | 'on_leave' | 'terminated';
export type TaxFilingStatus = 'single' | 'married' | 'head_of_household';
export type PayFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly';
export type TimeEntryStatus = 'pending' | 'approved' | 'rejected';
export type PayRunStatus = 'draft' | 'completed' | 'void';

export interface EmployeeBenefits {
  healthMonthly: number;
  retirement401kPct: number;
  dentalMonthly: number;
  visionMonthly: number;
}

export interface CustomDeduction {
  id: string;
  name: string;
  category: 'retirement' | 'medical' | 'loan' | 'union' | 'garnishment' | 'other';
  type: 'pre_tax' | 'post_tax';
  amount: number;
}

export interface BankAccountInfo {
  bankName: string;
  accountNumberLast4: string;
  routingNumberLast4: string;
  paymentMethod: 'direct_deposit' | 'check';
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarColor: string;
  role: string;
  department: string;
  employmentType: EmploymentType;
  payType: PayType;
  payRate: number; // hourly rate (e.g. 35) or annual salary (e.g. 85000)
  overtimeMultiplier: number; // default 1.5
  doubleOvertimeMultiplier?: number; // default 2.0 (Sunday/Public Holiday)
  status: EmployeeStatus;
  hireDate: string;
  taxFilingStatus: TaxFilingStatus;
  federalAllowances: number;
  stateTaxRate: number; // e.g. 4.5%
  additionalFederalWithholding: number;
  benefits: EmployeeBenefits;
  customDeductions?: CustomDeduction[];
  bankAccount: BankAccountInfo;
  ssnLast4: string;
}

export interface TimeEntry {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockIn?: string; // HH:mm
  clockOut?: string; // HH:mm
  regularHours: number;
  overtimeHours: number; // 1.5x standard overtime
  doubleOvertimeHours?: number; // 2.0x Sunday/Holiday overtime
  ptoHours: number;
  notes?: string;
  status: TimeEntryStatus;
  approvedBy?: string;
  approvedAt?: string;
}

export interface DeductionItem {
  id: string;
  name: string;
  amount: number;
  type: 'pre_tax' | 'post_tax';
  category?: string;
}

export interface PayRunItemCalculation {
  employeeId: string;
  employeeName: string;
  department: string;
  payType: PayType;
  baseRate: number;
  regularHours: number;
  regularPay: number;
  overtimeHours: number; // Total overtime hours
  overtimePay: number; // Total overtime pay
  regularOvertimeHours?: number; // 1.5x
  regularOvertimePay?: number;
  doubleOvertimeHours?: number; // 2.0x
  doubleOvertimePay?: number;
  ptoHours: number;
  ptoPay: number;
  bonus: number;
  commission: number;
  grossPay: number;
  // Pre-tax deductions
  preTax401k: number;
  preTaxHealth: number;
  preTaxDental: number;
  preTaxVision: number;
  customPreTaxDeductions?: number;
  totalPreTaxDeductions: number;
  itemizedPreTaxDeductions?: DeductionItem[];
  // Taxes
  taxableWages: number;
  federalIncomeTax: number;
  socialSecurityTax: number; // 6.2%
  medicareTax: number; // 1.45%
  stateIncomeTax: number;
  totalEmployeeTaxes: number;
  // Post-tax deductions
  postTaxDeductions: number;
  itemizedPostTaxDeductions?: DeductionItem[];
  // Net
  netPay: number;
  // Employer Taxes
  employerSocialSecurity: number; // 6.2%
  employerMedicare: number; // 1.45%
  employerFuta: number; // 0.6%
  employerSuta: number; // ~2.7%
  totalEmployerTaxes: number;
  totalEmployerCost: number;
}

export interface PayRun {
  id: string;
  periodName: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  paymentDate: string; // YYYY-MM-DD
  payFrequency: PayFrequency;
  status: PayRunStatus;
  totalGross: number;
  totalNet: number;
  totalEmployeeTaxes: number;
  totalEmployerTaxes: number;
  totalDeductions: number;
  totalPayrollCost: number;
  employeeCount: number;
  items: PayRunItemCalculation[];
  createdAt: string;
  completedAt?: string;
  notes?: string;
}

export interface Payslip {
  id: string;
  payRunId: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  employeeDepartment: string;
  employeeEmail: string;
  employeeAddress: string;
  ssnLast4: string;
  bankAccountLast4: string;
  paymentMethod: string;
  periodStart: string;
  periodEnd: string;
  paymentDate: string;
  payFrequency: PayFrequency;
  calculation: PayRunItemCalculation;
  ytd: {
    grossPay: number;
    netPay: number;
    taxes: number;
    deductions: number;
  };
  status: 'paid' | 'pending' | 'void';
}

export interface CompanySettings {
  companyName: string;
  legalEntityName: string;
  ein: string; // Employer Identification Number
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  currencySymbol: string;
  standardWorkHoursPerWeek: number;
  overtimeThresholdWeekly: number;
  defaultOvertimeMultiplier: number;
  defaultDoubleOvertimeMultiplier?: number; // e.g. 2.0 (Sunday/Holiday)
  payFrequency: PayFrequency;
  futaRate: number; // Federal Unemployment (0.006)
  sutaRate: number; // State Unemployment (0.027)
  socialSecurityRate: number; // 0.062
  medicareRate: number; // 0.0145
}
