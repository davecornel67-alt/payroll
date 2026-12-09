import { CompanySettings, Employee, PayRun, Payslip, TimeEntry } from '../types/payroll';
import { calculatePaycheck } from '../utils/payrollCalculator';

export const initialCompanySettings: CompanySettings = {
  companyName: 'Apex Meridian Technologies Inc.',
  legalEntityName: 'Apex Meridian Technologies, Inc.',
  ein: '84-2910482',
  phone: '(415) 890-4200',
  email: 'payroll@apexmeridian.io',
  address: '450 Mission Street, Suite 1200',
  city: 'San Francisco',
  state: 'CA',
  zip: '94105',
  currencySymbol: 'R',
  standardWorkHoursPerWeek: 40,
  overtimeThresholdWeekly: 40,
  defaultOvertimeMultiplier: 1.5,
  defaultDoubleOvertimeMultiplier: 2.0,
  payFrequency: 'biweekly',
  futaRate: 0.006, // 0.6%
  sutaRate: 0.027, // 2.7%
  socialSecurityRate: 0.062, // 6.2%
  medicareRate: 0.0145, // 1.45%
};

export const cleanSlateCompanySettings: CompanySettings = {
  companyName: 'Payroll Management',
  legalEntityName: 'Payroll Management (Pty) Ltd',
  ein: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  currencySymbol: 'R',
  standardWorkHoursPerWeek: 40,
  overtimeThresholdWeekly: 40,
  defaultOvertimeMultiplier: 1.5,
  defaultDoubleOvertimeMultiplier: 2.0,
  payFrequency: 'biweekly',
  futaRate: 0.006,
  sutaRate: 0.027,
  socialSecurityRate: 0.062,
  medicareRate: 0.0145,
};

export const initialEmployees: Employee[] = [
  {
    id: 'emp-101',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'marcus.vance@apexmeridian.io',
    phone: '(415) 301-4411',
    avatarColor: 'bg-indigo-600',
    role: 'Principal Platform Engineer',
    department: 'Engineering',
    employmentType: 'full_time',
    payType: 'salary',
    payRate: 154000,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2023-03-15',
    taxFilingStatus: 'married',
    federalAllowances: 2,
    stateTaxRate: 5.8,
    additionalFederalWithholding: 50,
    benefits: {
      healthMonthly: 180,
      retirement401kPct: 6,
      dentalMonthly: 35,
      visionMonthly: 15,
    },
    bankAccount: {
      bankName: 'Chase Bank',
      accountNumberLast4: '8841',
      routingNumberLast4: '0210',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '4192',
  },
  {
    id: 'emp-102',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.r@apexmeridian.io',
    phone: '(415) 912-8820',
    avatarColor: 'bg-emerald-600',
    role: 'Lead UI/UX Designer',
    department: 'Design',
    employmentType: 'full_time',
    payType: 'salary',
    payRate: 128000,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2023-08-01',
    taxFilingStatus: 'single',
    federalAllowances: 1,
    stateTaxRate: 5.2,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 140,
      retirement401kPct: 5,
      dentalMonthly: 25,
      visionMonthly: 10,
    },
    bankAccount: {
      bankName: 'Wells Fargo',
      accountNumberLast4: '3104',
      routingNumberLast4: '1210',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '6821',
  },
  {
    id: 'emp-103',
    firstName: 'Devon',
    lastName: 'Cole',
    email: 'devon.cole@apexmeridian.io',
    phone: '(510) 441-2918',
    avatarColor: 'bg-amber-600',
    role: 'Full-Stack Developer',
    department: 'Engineering',
    employmentType: 'full_time',
    payType: 'hourly',
    payRate: 55,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2024-01-10',
    taxFilingStatus: 'single',
    federalAllowances: 0,
    stateTaxRate: 5.0,
    additionalFederalWithholding: 25,
    benefits: {
      healthMonthly: 120,
      retirement401kPct: 4,
      dentalMonthly: 25,
      visionMonthly: 10,
    },
    bankAccount: {
      bankName: 'Bank of America',
      accountNumberLast4: '7412',
      routingNumberLast4: '3211',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '1154',
  },
  {
    id: 'emp-104',
    firstName: 'Sarah',
    lastName: 'Al-Mansoor',
    email: 'sarah.m@apexmeridian.io',
    phone: '(408) 672-3390',
    avatarColor: 'bg-rose-600',
    role: 'Technical Account Executive',
    department: 'Sales',
    employmentType: 'full_time',
    payType: 'salary',
    payRate: 95000,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2023-11-20',
    taxFilingStatus: 'married',
    federalAllowances: 3,
    stateTaxRate: 4.8,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 160,
      retirement401kPct: 5,
      dentalMonthly: 30,
      visionMonthly: 12,
    },
    bankAccount: {
      bankName: 'Citibank',
      accountNumberLast4: '9021',
      routingNumberLast4: '0212',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '7729',
  },
  {
    id: 'emp-105',
    firstName: 'Jordan',
    lastName: 'Hayward',
    email: 'jordan.h@apexmeridian.io',
    phone: '(415) 778-9921',
    avatarColor: 'bg-cyan-600',
    role: 'Tier 2 Support Specialist',
    department: 'Support',
    employmentType: 'full_time',
    payType: 'hourly',
    payRate: 34,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2024-04-02',
    taxFilingStatus: 'single',
    federalAllowances: 1,
    stateTaxRate: 4.5,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 90,
      retirement401kPct: 3,
      dentalMonthly: 20,
      visionMonthly: 8,
    },
    bankAccount: {
      bankName: 'Capital One',
      accountNumberLast4: '5561',
      routingNumberLast4: '0514',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '3890',
  },
  {
    id: 'emp-106',
    firstName: 'Chloe',
    lastName: 'Kaufman',
    email: 'chloe.k@apexmeridian.io',
    phone: '(650) 881-2245',
    avatarColor: 'bg-purple-600',
    role: 'Operations & People Coordinator',
    department: 'Operations',
    employmentType: 'full_time',
    payType: 'salary',
    payRate: 72000,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2024-02-15',
    taxFilingStatus: 'single',
    federalAllowances: 1,
    stateTaxRate: 4.5,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 110,
      retirement401kPct: 4,
      dentalMonthly: 25,
      visionMonthly: 10,
    },
    bankAccount: {
      bankName: 'Silicon Valley Bank',
      accountNumberLast4: '4198',
      routingNumberLast4: '1211',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '9045',
  },
  {
    id: 'emp-107',
    firstName: 'Tariq',
    lastName: 'Nasser',
    email: 'tariq.n@apexmeridian.io',
    phone: '(415) 609-1833',
    avatarColor: 'bg-teal-600',
    role: 'Infrastructure DevOps Specialist',
    department: 'Engineering',
    employmentType: 'full_time',
    payType: 'hourly',
    payRate: 62,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2023-09-01',
    taxFilingStatus: 'married',
    federalAllowances: 2,
    stateTaxRate: 5.5,
    additionalFederalWithholding: 40,
    benefits: {
      healthMonthly: 170,
      retirement401kPct: 6,
      dentalMonthly: 30,
      visionMonthly: 15,
    },
    bankAccount: {
      bankName: 'PNC Bank',
      accountNumberLast4: '6220',
      routingNumberLast4: '0719',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '5281',
  },
  {
    id: 'emp-108',
    firstName: 'Zoe',
    lastName: 'Nguyen',
    email: 'zoe.nguyen@apexmeridian.io',
    phone: '(510) 902-3112',
    avatarColor: 'bg-orange-600',
    role: 'Product Marketing Specialist',
    department: 'Marketing',
    employmentType: 'part_time',
    payType: 'hourly',
    payRate: 42,
    overtimeMultiplier: 1.5,
    status: 'active',
    hireDate: '2024-05-12',
    taxFilingStatus: 'single',
    federalAllowances: 0,
    stateTaxRate: 4.5,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 0,
      retirement401kPct: 2,
      dentalMonthly: 0,
      visionMonthly: 0,
    },
    bankAccount: {
      bankName: 'Chase Bank',
      accountNumberLast4: '1902',
      routingNumberLast4: '0210',
      paymentMethod: 'direct_deposit',
    },
    ssnLast4: '8431',
  },
];

// Time entries for current cycle (e.g. Sep 01 - Sep 14, 2026)
export const initialTimeEntries: TimeEntry[] = [
  // Devon Cole (Hourly 55)
  {
    id: 'time-101',
    employeeId: 'emp-103',
    date: '2026-09-01',
    clockIn: '08:30',
    clockOut: '17:30',
    regularHours: 8,
    overtimeHours: 0.5,
    ptoHours: 0,
    notes: 'Sprint deployment and auth migration',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-02T10:00:00Z',
  },
  {
    id: 'time-102',
    employeeId: 'emp-103',
    date: '2026-09-02',
    clockIn: '09:00',
    clockOut: '17:30',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Client webhook pipeline troubleshooting',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-03T09:30:00Z',
  },
  {
    id: 'time-103',
    employeeId: 'emp-103',
    date: '2026-09-03',
    clockIn: '08:45',
    clockOut: '18:45',
    regularHours: 8,
    overtimeHours: 1.5,
    ptoHours: 0,
    notes: 'Database schema migration and load test',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-04T08:15:00Z',
  },
  {
    id: 'time-104',
    employeeId: 'emp-103',
    date: '2026-09-04',
    clockIn: '09:00',
    clockOut: '17:00',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'API documentation sync',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-05T09:00:00Z',
  },
  {
    id: 'time-105',
    employeeId: 'emp-103',
    date: '2026-09-08',
    clockIn: '08:30',
    clockOut: '18:00',
    regularHours: 8,
    overtimeHours: 1.0,
    ptoHours: 0,
    notes: 'Frontend refactoring for high-throughput batch view',
    status: 'pending',
  },
  {
    id: 'time-106',
    employeeId: 'emp-103',
    date: '2026-09-09',
    clockIn: '09:00',
    clockOut: '17:00',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Unit test suite coverage enhancements',
    status: 'pending',
  },

  // Jordan Hayward (Hourly 34)
  {
    id: 'time-201',
    employeeId: 'emp-105',
    date: '2026-09-01',
    clockIn: '08:00',
    clockOut: '16:30',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Tier 2 ticket escalation resolutions',
    status: 'approved',
    approvedBy: 'Chloe Kaufman',
    approvedAt: '2026-09-02T11:00:00Z',
  },
  {
    id: 'time-202',
    employeeId: 'emp-105',
    date: '2026-09-02',
    clockIn: '08:00',
    clockOut: '18:00',
    regularHours: 8,
    overtimeHours: 1.5,
    ptoHours: 0,
    notes: 'High severity incident triage overtime',
    status: 'approved',
    approvedBy: 'Chloe Kaufman',
    approvedAt: '2026-09-03T11:15:00Z',
  },
  {
    id: 'time-203',
    employeeId: 'emp-105',
    date: '2026-09-03',
    clockIn: '08:30',
    clockOut: '17:00',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Customer onboarding verification',
    status: 'approved',
    approvedBy: 'Chloe Kaufman',
    approvedAt: '2026-09-04T10:00:00Z',
  },
  {
    id: 'time-204',
    employeeId: 'emp-105',
    date: '2026-09-08',
    clockIn: '08:00',
    clockOut: '17:00',
    regularHours: 8,
    overtimeHours: 0.5,
    ptoHours: 0,
    notes: 'Live chat support coverage',
    status: 'pending',
  },
  {
    id: 'time-205',
    employeeId: 'emp-105',
    date: '2026-09-09',
    clockIn: '08:00',
    clockOut: '16:30',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'KB article authoring',
    status: 'pending',
  },

  // Tariq Nasser (Hourly 62)
  {
    id: 'time-301',
    employeeId: 'emp-107',
    date: '2026-09-02',
    clockIn: '07:30',
    clockOut: '17:30',
    regularHours: 8,
    overtimeHours: 1.5,
    ptoHours: 0,
    notes: 'Kubernetes cluster rolling upgrade and canary test',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-03T09:00:00Z',
  },
  {
    id: 'time-302',
    employeeId: 'emp-107',
    date: '2026-09-03',
    clockIn: '08:00',
    clockOut: '18:30',
    regularHours: 8,
    overtimeHours: 2.0,
    ptoHours: 0,
    notes: 'Cloud security audit and IAM policy enforcement',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-04T09:30:00Z',
  },
  {
    id: 'time-303',
    employeeId: 'emp-107',
    date: '2026-09-04',
    clockIn: '08:00',
    clockOut: '16:30',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'CI/CD pipeline latency optimization',
    status: 'approved',
    approvedBy: 'Marcus Vance',
    approvedAt: '2026-09-05T08:30:00Z',
  },
  {
    id: 'time-304',
    employeeId: 'emp-107',
    date: '2026-09-08',
    clockIn: '08:00',
    clockOut: '16:30',
    regularHours: 8,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Monitoring dashboards update',
    status: 'pending',
  },

  // Zoe Nguyen (Hourly 42 - Part Time)
  {
    id: 'time-401',
    employeeId: 'emp-108',
    date: '2026-09-02',
    clockIn: '10:00',
    clockOut: '15:00',
    regularHours: 5,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Product launch collateral preparation',
    status: 'approved',
    approvedBy: 'Chloe Kaufman',
    approvedAt: '2026-09-03T10:00:00Z',
  },
  {
    id: 'time-402',
    employeeId: 'emp-108',
    date: '2026-09-04',
    clockIn: '09:30',
    clockOut: '15:30',
    regularHours: 6,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Social media metrics & newsletter drafting',
    status: 'approved',
    approvedBy: 'Chloe Kaufman',
    approvedAt: '2026-09-05T11:00:00Z',
  },
  {
    id: 'time-403',
    employeeId: 'emp-108',
    date: '2026-09-08',
    clockIn: '10:00',
    clockOut: '16:00',
    regularHours: 6,
    overtimeHours: 0,
    ptoHours: 0,
    notes: 'Case study customer interview coordination',
    status: 'pending',
  },
];

// Helper to generate seed PayRuns & Payslips
export const generateSeedPayHistory = (): { payRuns: PayRun[]; payslips: Payslip[] } => {
  const settings = initialCompanySettings;

  // Pay Period 1: Aug 01, 2026 - Aug 15, 2026 (Paid Aug 20, 2026)
  const items1 = initialEmployees.map((emp) => {
    let regularHours = 80;
    let overtimeHours = 0;
    let bonus = 0;

    if (emp.payType === 'hourly') {
      if (emp.id === 'emp-103') {
        regularHours = 80;
        overtimeHours = 4.5;
      } else if (emp.id === 'emp-105') {
        regularHours = 80;
        overtimeHours = 3;
      } else if (emp.id === 'emp-107') {
        regularHours = 80;
        overtimeHours = 6;
      } else if (emp.id === 'emp-108') {
        regularHours = 38;
      }
    } else {
      if (emp.id === 'emp-104') {
        bonus = 1200; // sales bonus
      }
    }

    return calculatePaycheck({
      employee: emp,
      regularHours,
      overtimeHours,
      bonus,
      settings,
    });
  });

  const payRun1: PayRun = {
    id: 'pr-2026-08A',
    periodName: 'Regular Bi-Weekly (Cycle 16)',
    periodStart: '2026-08-01',
    periodEnd: '2026-08-15',
    paymentDate: '2026-08-20',
    payFrequency: 'biweekly',
    status: 'completed',
    totalGross: items1.reduce((acc, i) => acc + i.grossPay, 0),
    totalNet: items1.reduce((acc, i) => acc + i.netPay, 0),
    totalEmployeeTaxes: items1.reduce((acc, i) => acc + i.totalEmployeeTaxes, 0),
    totalEmployerTaxes: items1.reduce((acc, i) => acc + i.totalEmployerTaxes, 0),
    totalDeductions: items1.reduce((acc, i) => acc + i.totalPreTaxDeductions, 0),
    totalPayrollCost: items1.reduce((acc, i) => acc + i.totalEmployerCost, 0),
    employeeCount: items1.length,
    items: items1,
    createdAt: '2026-08-16T09:00:00Z',
    completedAt: '2026-08-18T14:30:00Z',
    notes: 'August mid-month cycle processed successfully via Direct Deposit ACH.',
  };

  // Pay Period 2: Aug 16, 2026 - Aug 31, 2026 (Paid Sep 05, 2026)
  const items2 = initialEmployees.map((emp) => {
    let regularHours = 80;
    let overtimeHours = 0;
    let bonus = 0;

    if (emp.payType === 'hourly') {
      if (emp.id === 'emp-103') {
        regularHours = 80;
        overtimeHours = 3.0;
      } else if (emp.id === 'emp-105') {
        regularHours = 80;
        overtimeHours = 2.0;
      } else if (emp.id === 'emp-107') {
        regularHours = 80;
        overtimeHours = 5.0;
      } else if (emp.id === 'emp-108') {
        regularHours = 40;
      }
    }

    return calculatePaycheck({
      employee: emp,
      regularHours,
      overtimeHours,
      bonus,
      settings,
    });
  });

  const payRun2: PayRun = {
    id: 'pr-2026-08B',
    periodName: 'Regular Bi-Weekly (Cycle 17)',
    periodStart: '2026-08-16',
    periodEnd: '2026-08-31',
    paymentDate: '2026-09-05',
    payFrequency: 'biweekly',
    status: 'completed',
    totalGross: items2.reduce((acc, i) => acc + i.grossPay, 0),
    totalNet: items2.reduce((acc, i) => acc + i.netPay, 0),
    totalEmployeeTaxes: items2.reduce((acc, i) => acc + i.totalEmployeeTaxes, 0),
    totalEmployerTaxes: items2.reduce((acc, i) => acc + i.totalEmployerTaxes, 0),
    totalDeductions: items2.reduce((acc, i) => acc + i.totalPreTaxDeductions, 0),
    totalPayrollCost: items2.reduce((acc, i) => acc + i.totalEmployerCost, 0),
    employeeCount: items2.length,
    items: items2,
    createdAt: '2026-09-01T09:00:00Z',
    completedAt: '2026-09-03T16:00:00Z',
    notes: 'August month-end cycle processed. Disbursed to all active employee accounts.',
  };

  const payslips: Payslip[] = [];

  // Generate payslips for Run 1
  items1.forEach((item) => {
    const emp = initialEmployees.find((e) => e.id === item.employeeId)!;
    payslips.push({
      id: `ps-${payRun1.id}-${emp.id}`,
      payRunId: payRun1.id,
      employeeId: emp.id,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      employeeRole: emp.role,
      employeeDepartment: emp.department,
      employeeEmail: emp.email,
      employeeAddress: `${settings.city}, ${settings.state}`,
      ssnLast4: emp.ssnLast4,
      bankAccountLast4: emp.bankAccount.accountNumberLast4,
      paymentMethod: emp.bankAccount.bankName,
      periodStart: payRun1.periodStart,
      periodEnd: payRun1.periodEnd,
      paymentDate: payRun1.paymentDate,
      payFrequency: payRun1.payFrequency,
      calculation: item,
      ytd: {
        grossPay: item.grossPay * 15,
        netPay: item.netPay * 15,
        taxes: item.totalEmployeeTaxes * 15,
        deductions: item.totalPreTaxDeductions * 15,
      },
      status: 'paid',
    });
  });

  // Generate payslips for Run 2
  items2.forEach((item) => {
    const emp = initialEmployees.find((e) => e.id === item.employeeId)!;
    payslips.push({
      id: `ps-${payRun2.id}-${emp.id}`,
      payRunId: payRun2.id,
      employeeId: emp.id,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      employeeRole: emp.role,
      employeeDepartment: emp.department,
      employeeEmail: emp.email,
      employeeAddress: `${settings.city}, ${settings.state}`,
      ssnLast4: emp.ssnLast4,
      bankAccountLast4: emp.bankAccount.accountNumberLast4,
      paymentMethod: emp.bankAccount.bankName,
      periodStart: payRun2.periodStart,
      periodEnd: payRun2.periodEnd,
      paymentDate: payRun2.paymentDate,
      payFrequency: payRun2.payFrequency,
      calculation: item,
      ytd: {
        grossPay: item.grossPay * 16,
        netPay: item.netPay * 16,
        taxes: item.totalEmployeeTaxes * 16,
        deductions: item.totalPreTaxDeductions * 16,
      },
      status: 'paid',
    });
  });

  return {
    payRuns: [payRun2, payRun1],
    payslips,
  };
};
