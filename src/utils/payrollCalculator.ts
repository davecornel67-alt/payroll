import { CompanySettings, DeductionItem, Employee, PayFrequency, PayRunItemCalculation, Payslip } from '../types/payroll';

export const getPayPeriodsPerYear = (frequency: PayFrequency): number => {
  switch (frequency) {
    case 'weekly':
      return 52;
    case 'biweekly':
      return 26;
    case 'semimonthly':
      return 24;
    case 'monthly':
      return 12;
    default:
      return 26;
  }
};

export const formatCurrency = (amount: number, symbol = 'R'): string => {
  const isNegative = amount < 0;
  const absVal = Math.abs(amount);
  const formatted = absVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const cleanSymbol = symbol ? symbol.trim() : 'R';
  const spacer = cleanSymbol.length > 1 || cleanSymbol === 'R' ? ' ' : '';
  return `${isNegative ? '-' : ''}${cleanSymbol}${spacer}${formatted}`;
};

export const formatHours = (hours: number): string => {
  return `${hours.toFixed(1)} hrs`;
};

// Estimate Federal Income Tax based on annualized taxable wages and filing status
export const estimateFederalIncomeTax = (
  annualTaxable: number,
  filingStatus: string,
  allowances: number = 0
): number => {
  // Approximate standard deduction allowances ($4,300 per allowance)
  const adjustedAnnual = Math.max(0, annualTaxable - allowances * 4300);

  let tax = 0;
  if (filingStatus === 'married') {
    if (adjustedAnnual <= 23200) {
      tax = adjustedAnnual * 0.10;
    } else if (adjustedAnnual <= 94300) {
      tax = 2320 + (adjustedAnnual - 23200) * 0.12;
    } else if (adjustedAnnual <= 201050) {
      tax = 10852 + (adjustedAnnual - 94300) * 0.22;
    } else {
      tax = 34337 + (adjustedAnnual - 201050) * 0.24;
    }
  } else {
    // Single or Head of Household
    if (adjustedAnnual <= 11600) {
      tax = adjustedAnnual * 0.10;
    } else if (adjustedAnnual <= 47150) {
      tax = 1160 + (adjustedAnnual - 11600) * 0.12;
    } else if (adjustedAnnual <= 100525) {
      tax = 5426 + (adjustedAnnual - 47150) * 0.22;
    } else {
      tax = 17168.5 + (adjustedAnnual - 100525) * 0.24;
    }
  }

  return tax;
};

export interface PaycheckCalculationInput {
  employee: Employee;
  regularHours?: number;
  overtimeHours?: number; // Standard 1.5x overtime hours
  doubleOvertimeHours?: number; // Sunday / Holiday 2.0x overtime hours
  ptoHours?: number;
  bonus?: number;
  commission?: number;
  customPreTaxDeductions?: number;
  customPostTaxDeductions?: number;
  customDeductionsList?: DeductionItem[];
  settings: CompanySettings;
}

export const calculatePaycheck = ({
  employee,
  regularHours = 0,
  overtimeHours = 0,
  doubleOvertimeHours = 0,
  ptoHours = 0,
  bonus = 0,
  commission = 0,
  customPreTaxDeductions = 0,
  customPostTaxDeductions = 0,
  customDeductionsList,
  settings,
}: PaycheckCalculationInput): PayRunItemCalculation => {
  const periodsPerYear = getPayPeriodsPerYear(settings.payFrequency);
  const periodsRatio = 12 / periodsPerYear; // monthly deduction factor

  let regularPay = 0;
  let regularOvertimePay = 0;
  let doubleOvertimePay = 0;
  let ptoPay = 0;
  let baseRate = employee.payRate;

  const otMultiplier = employee.overtimeMultiplier || settings.defaultOvertimeMultiplier || 1.5;
  const doubleOtMultiplier = employee.doubleOvertimeMultiplier || settings.defaultDoubleOvertimeMultiplier || 2.0;

  if (employee.payType === 'salary') {
    // Annual salary divided by pay periods
    regularPay = employee.payRate / periodsPerYear;
    // Standard hourly equivalent (based on 2080 hours per year)
    const hourlyEquivalent = employee.payRate / 2080;
    baseRate = hourlyEquivalent;
    regularOvertimePay = overtimeHours * hourlyEquivalent * otMultiplier;
    doubleOvertimePay = doubleOvertimeHours * hourlyEquivalent * doubleOtMultiplier;
    ptoPay = 0; // Salary includes PTO
  } else {
    // Hourly
    regularPay = regularHours * employee.payRate;
    regularOvertimePay = overtimeHours * employee.payRate * otMultiplier;
    doubleOvertimePay = doubleOvertimeHours * employee.payRate * doubleOtMultiplier;
    ptoPay = ptoHours * employee.payRate;
  }

  const totalOvertimeHours = overtimeHours + doubleOvertimeHours;
  const totalOvertimePay = regularOvertimePay + doubleOvertimePay;
  const grossPay = regularPay + totalOvertimePay + ptoPay + bonus + commission;

  // Pre-tax deductions calculation
  const itemizedPreTax: DeductionItem[] = [];
  const preTax401k = (grossPay * (employee.benefits?.retirement401kPct || 0)) / 100;
  if (preTax401k > 0) {
    itemizedPreTax.push({
      id: 'ded-pension',
      name: 'Pension / Retirement Fund',
      amount: preTax401k,
      type: 'pre_tax',
      category: 'retirement',
    });
  }

  const preTaxHealth = (employee.benefits?.healthMonthly || 0) * periodsRatio;
  if (preTaxHealth > 0) {
    itemizedPreTax.push({
      id: 'ded-medical',
      name: 'Medical Aid / Health',
      amount: preTaxHealth,
      type: 'pre_tax',
      category: 'medical',
    });
  }

  const preTaxDental = (employee.benefits?.dentalMonthly || 0) * periodsRatio;
  if (preTaxDental > 0) {
    itemizedPreTax.push({
      id: 'ded-dental',
      name: 'Dental Care',
      amount: preTaxDental,
      type: 'pre_tax',
      category: 'medical',
    });
  }

  const preTaxVision = (employee.benefits?.visionMonthly || 0) * periodsRatio;
  if (preTaxVision > 0) {
    itemizedPreTax.push({
      id: 'ded-vision',
      name: 'Vision Care',
      amount: preTaxVision,
      type: 'pre_tax',
      category: 'medical',
    });
  }

  // Pre-tax deductions configured on the employee
  if (employee.customDeductions && employee.customDeductions.length > 0) {
    employee.customDeductions
      .filter((d) => d.type === 'pre_tax')
      .forEach((d) => {
        itemizedPreTax.push({
          id: d.id,
          name: d.name,
          amount: d.amount,
          type: 'pre_tax',
          category: d.category,
        });
      });
  }

  // Any custom pre-tax adjustments entered in wizard
  if (customPreTaxDeductions > 0) {
    itemizedPreTax.push({
      id: 'ded-pretax-adj',
      name: 'Additional Pre-Tax Deduction',
      amount: customPreTaxDeductions,
      type: 'pre_tax',
    });
  }

  // If specific deduction overrides passed
  if (customDeductionsList && customDeductionsList.length > 0) {
    customDeductionsList
      .filter((d) => d.type === 'pre_tax' && !itemizedPreTax.some((existing) => existing.id === d.id))
      .forEach((d) => itemizedPreTax.push(d));
  }

  const totalPreTaxDeductions = itemizedPreTax.reduce((acc, curr) => acc + curr.amount, 0);
  const taxableWages = Math.max(0, grossPay - totalPreTaxDeductions);

  // Post-tax deductions calculation
  const itemizedPostTax: DeductionItem[] = [];
  if (employee.customDeductions && employee.customDeductions.length > 0) {
    employee.customDeductions
      .filter((d) => d.type === 'post_tax')
      .forEach((d) => {
        itemizedPostTax.push({
          id: d.id,
          name: d.name,
          amount: d.amount,
          type: 'post_tax',
          category: d.category,
        });
      });
  }

  if (customPostTaxDeductions > 0) {
    itemizedPostTax.push({
      id: 'ded-posttax-adj',
      name: 'Additional Post-Tax Deduction (Loan/Advance)',
      amount: customPostTaxDeductions,
      type: 'post_tax',
    });
  }

  if (customDeductionsList && customDeductionsList.length > 0) {
    customDeductionsList
      .filter((d) => d.type === 'post_tax' && !itemizedPostTax.some((existing) => existing.id === d.id))
      .forEach((d) => itemizedPostTax.push(d));
  }

  const postTaxDeductions = itemizedPostTax.reduce((acc, curr) => acc + curr.amount, 0);

  // Taxes
  // FICA
  const socialSecurityTax = grossPay * settings.socialSecurityRate;
  const medicareTax = grossPay * settings.medicareRate;

  // Income Tax on taxable wages
  const annualizedTaxable = taxableWages * periodsPerYear;
  const annualFederalTax = estimateFederalIncomeTax(
    annualizedTaxable,
    employee.taxFilingStatus,
    employee.federalAllowances
  );
  const federalIncomeTax = (annualFederalTax / periodsPerYear) + (employee.additionalFederalWithholding || 0);

  // State / Regional Income Tax
  const stateIncomeTax = (taxableWages * (employee.stateTaxRate || 4.25)) / 100;

  const totalEmployeeTaxes = federalIncomeTax + socialSecurityTax + medicareTax + stateIncomeTax;

  // Net Pay: Gross - PreTax - Taxes - PostTax
  const netPay = Math.max(0, grossPay - totalPreTaxDeductions - totalEmployeeTaxes - postTaxDeductions);

  // Employer Taxes & Costs
  const employerSocialSecurity = grossPay * settings.socialSecurityRate;
  const employerMedicare = grossPay * settings.medicareRate;
  const employerFuta = grossPay * settings.futaRate;
  const employerSuta = grossPay * settings.sutaRate;
  const totalEmployerTaxes = employerSocialSecurity + employerMedicare + employerFuta + employerSuta;
  const totalEmployerCost = grossPay + totalEmployerTaxes;

  return {
    employeeId: employee.id,
    employeeName: `${employee.firstName} ${employee.lastName}`,
    department: employee.department,
    payType: employee.payType,
    baseRate: employee.payType === 'salary' ? employee.payRate : baseRate,
    regularHours,
    regularPay,
    overtimeHours: totalOvertimeHours,
    overtimePay: totalOvertimePay,
    regularOvertimeHours: overtimeHours,
    regularOvertimePay,
    doubleOvertimeHours,
    doubleOvertimePay,
    ptoHours,
    ptoPay,
    bonus,
    commission,
    grossPay,
    preTax401k,
    preTaxHealth,
    preTaxDental,
    preTaxVision,
    customPreTaxDeductions,
    totalPreTaxDeductions,
    itemizedPreTaxDeductions: itemizedPreTax,
    taxableWages,
    federalIncomeTax,
    socialSecurityTax,
    medicareTax,
    stateIncomeTax,
    totalEmployeeTaxes,
    postTaxDeductions,
    itemizedPostTaxDeductions: itemizedPostTax,
    netPay,
    employerSocialSecurity,
    employerMedicare,
    employerFuta,
    employerSuta,
    totalEmployerTaxes,
    totalEmployerCost,
  };
};

export const exportToCSV = (filename: string, rows: Record<string, string | number>[]): void => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row =>
      headers
        .map(header => {
          const val = row[header];
          if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val !== undefined && val !== null ? val : '';
        })
        .join(',')
    ),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
