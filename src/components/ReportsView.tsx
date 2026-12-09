import React from 'react';
import {
  BarChart3,
  Download,
  ShieldCheck,
  Building,
  TrendingUp,
  Clock,
  DollarSign,
  FileSpreadsheet,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { formatCurrency, exportToCSV } from '../utils/payrollCalculator';

export const ReportsView: React.FC = () => {
  const { payRuns, employees, timeEntries, companySettings } = usePayroll();

  // Aggregate overall YTD numbers
  const ytdStats = React.useMemo(() => {
    let gross = 0;
    let net = 0;
    let employeeTaxes = 0;
    let employerTaxes = 0;
    let deductions = 0;
    let fedTax = 0;
    let stateTax = 0;
    let socialSecurity = 0;
    let medicare = 0;
    let employerFuta = 0;
    let employerSuta = 0;

    payRuns.forEach((run) => {
      gross += run.totalGross;
      net += run.totalNet;
      employeeTaxes += run.totalEmployeeTaxes;
      employerTaxes += run.totalEmployerTaxes;
      deductions += run.totalDeductions;

      run.items.forEach((item) => {
        fedTax += item.federalIncomeTax;
        stateTax += item.stateIncomeTax;
        socialSecurity += item.socialSecurityTax + item.employerSocialSecurity;
        medicare += item.medicareTax + item.employerMedicare;
        employerFuta += item.employerFuta;
        employerSuta += item.employerSuta;
      });
    });

    return {
      gross,
      net,
      employeeTaxes,
      employerTaxes,
      deductions,
      fedTax,
      stateTax,
      socialSecurity,
      medicare,
      employerFuta,
      employerSuta,
      totalTaxLiability: fedTax + stateTax + socialSecurity + medicare + employerFuta + employerSuta,
    };
  }, [payRuns]);

  // Export 1: Master Payroll Journal
  const handleExportJournal = () => {
    const rows: Record<string, string | number>[] = [];
    payRuns.forEach((run) => {
      run.items.forEach((item) => {
        rows.push({
          'Pay Run ID': run.id,
          'Pay Run Name': run.periodName,
          'Pay Date': run.paymentDate,
          'Period Start': run.periodStart,
          'Period End': run.periodEnd,
          'Employee ID': item.employeeId,
          'Employee Name': item.employeeName,
          'Department': item.department,
          'Pay Type': item.payType,
          'Regular Hours': item.regularHours,
          'Regular Pay': item.regularPay.toFixed(2),
          'Overtime Hours': item.overtimeHours,
          'Overtime Pay': item.overtimePay.toFixed(2),
          'Bonus': item.bonus.toFixed(2),
          'Gross Pay': item.grossPay.toFixed(2),
          'Pre-Tax 401k': item.preTax401k.toFixed(2),
          'Pre-Tax Health': item.preTaxHealth.toFixed(2),
          'Pre-Tax Dental & Vision': (item.preTaxDental + item.preTaxVision).toFixed(2),
          'Federal Income Tax': item.federalIncomeTax.toFixed(2),
          'Social Security (Employee)': item.socialSecurityTax.toFixed(2),
          'Medicare (Employee)': item.medicareTax.toFixed(2),
          'State Tax': item.stateIncomeTax.toFixed(2),
          'Total Employee Taxes': item.totalEmployeeTaxes.toFixed(2),
          'Net Take-Home Pay': item.netPay.toFixed(2),
          'Employer FICA': (item.employerSocialSecurity + item.employerMedicare).toFixed(2),
          'Employer FUTA/SUTA': (item.employerFuta + item.employerSuta).toFixed(2),
          'Total Employer Cost': item.totalEmployerCost.toFixed(2),
        });
      });
    });
    exportToCSV(`master_payroll_journal_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  // Export 2: Employee Roster
  const handleExportEmployeeRoster = () => {
    const rows = employees.map((e) => ({
      'Employee ID': e.id,
      'First Name': e.firstName,
      'Last Name': e.lastName,
      'Email': e.email,
      'Phone': e.phone,
      'Department': e.department,
      'Role': e.role,
      'Employment Type': e.employmentType,
      'Pay Type': e.payType,
      'Rate': e.payRate,
      'Overtime Multiplier': e.overtimeMultiplier,
      'Status': e.status,
      'Filing Status': e.taxFilingStatus,
      'Federal Allowances': e.federalAllowances,
      'State Tax Rate': e.stateTaxRate,
      '401k Contribution (%)': e.benefits.retirement401kPct,
      [`Monthly Health (${companySettings.currencySymbol})`]: e.benefits.healthMonthly,
      'Bank Name': e.bankAccount.bankName,
      'Account Last 4': e.bankAccount.accountNumberLast4,
      'SSN Last 4': e.ssnLast4,
    }));
    exportToCSV(`employee_master_roster_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  // Export 3: Tax Liability Summary
  const handleExportTaxReport = () => {
    const rows = [
      { 'Tax Authority': 'Federal (IRS)', 'Component': 'Federal Income Tax (FIT) Withheld', 'Amount': ytdStats.fedTax.toFixed(2) },
      { 'Tax Authority': 'Federal (IRS)', 'Component': 'Social Security (Combined Employee & Employer)', 'Amount': ytdStats.socialSecurity.toFixed(2) },
      { 'Tax Authority': 'Federal (IRS)', 'Component': 'Medicare (Combined Employee & Employer)', 'Amount': ytdStats.medicare.toFixed(2) },
      { 'Tax Authority': 'Federal (IRS)', 'Component': 'Federal Unemployment Tax (FUTA 0.6%)', 'Amount': ytdStats.employerFuta.toFixed(2) },
      { 'Tax Authority': `State (${companySettings.state})`, 'Component': 'State Income Tax Withheld', 'Amount': ytdStats.stateTax.toFixed(2) },
      { 'Tax Authority': `State (${companySettings.state})`, 'Component': 'State Unemployment Tax (SUTA 2.7%)', 'Amount': ytdStats.employerSuta.toFixed(2) },
      { 'Tax Authority': 'Total Liabilities', 'Component': 'Aggregate Tax Liability Accrued', 'Amount': ytdStats.totalTaxLiability.toFixed(2) },
    ];
    exportToCSV(`tax_liabilities_accrual_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Payroll Analytics & Tax Liability Accruals
          </h2>
          <p className="text-sm text-slate-500">
            Audit cumulative payroll disbursements, statutory tax withholdings, and export compliance journals.
          </p>
        </div>
      </div>

      {/* High-Level Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Cumulative Gross Payroll</span>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-1">
            {formatCurrency(ytdStats.gross, companySettings.currencySymbol)}
          </div>
          <span className="text-xs text-slate-400 mt-2 block">
            Across {payRuns.length} recorded cycles
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Net Take-Home</span>
          <div className="text-2xl font-bold text-emerald-700 font-mono mt-1">
            {formatCurrency(ytdStats.net, companySettings.currencySymbol)}
          </div>
          <span className="text-xs text-emerald-600 mt-2 block">
            Direct deposit ACH funded
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Tax Accruals (IRS & State)</span>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-1">
            {formatCurrency(ytdStats.totalTaxLiability, companySettings.currencySymbol)}
          </div>
          <span className="text-xs text-slate-400 mt-2 block">
            Employee + Employer liabilities
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Pre-Tax Benefit Reserves</span>
          <div className="text-2xl font-bold text-indigo-700 font-mono mt-1">
            {formatCurrency(ytdStats.deductions, companySettings.currencySymbol)}
          </div>
          <span className="text-xs text-slate-400 mt-2 block">
            401(k), Health, Dental, Vision
          </span>
        </div>
      </div>

      {/* Tax Liability Table & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Statutory Tax Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 text-sm">
                Statutory Tax Liabilities & Withholding
              </h3>
            </div>
            <button
              onClick={handleExportTaxReport}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs mt-3">
            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">Federal Income Tax (FIT)</span>
                <div className="text-[11px] text-slate-400">IRS Form 941 quarterly liability</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.fedTax, companySettings.currencySymbol)}</span>
            </div>

            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">Social Security (OASDI 12.4% total)</span>
                <div className="text-[11px] text-slate-400">6.2% Employee + 6.2% Employer Match</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.socialSecurity, companySettings.currencySymbol)}</span>
            </div>

            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">Medicare (HI 2.9% total)</span>
                <div className="text-[11px] text-slate-400">1.45% Employee + 1.45% Employer Match</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.medicare, companySettings.currencySymbol)}</span>
            </div>

            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">State Income Tax ({companySettings.state})</span>
                <div className="text-[11px] text-slate-400">State department of revenue withholdings</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.stateTax, companySettings.currencySymbol)}</span>
            </div>

            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">Federal Unemployment (FUTA 0.6%)</span>
                <div className="text-[11px] text-slate-400">Employer-paid Federal Unemployment</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.employerFuta, companySettings.currencySymbol)}</span>
            </div>

            <div className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-medium text-slate-800">State Unemployment (SUTA 2.7%)</span>
                <div className="text-[11px] text-slate-400">Employer-paid State Unemployment</div>
              </div>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(ytdStats.employerSuta, companySettings.currencySymbol)}</span>
            </div>

            <div className="pt-3 pb-1 flex justify-between items-center font-bold text-sm bg-slate-50/70 px-2 rounded-lg mt-2">
              <span className="text-slate-900">Total Statutory Liabilities Accrued</span>
              <span className="font-mono text-indigo-700">{formatCurrency(ytdStats.totalTaxLiability, companySettings.currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* Report Download Center */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-900 text-sm">
              Compliance & Accounting Export Center
            </h3>
          </div>

          <p className="text-xs text-slate-500">
            Download standard format accounting logs, payroll journals, and compliance records for bookkeeping and tax preparation.
          </p>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Itemized Payroll Journal CSV</h4>
                <p className="text-[11px] text-slate-500">
                  Full ledger lines: Gross wages, regular, overtime, taxes, deductions, and net disbursements.
                </p>
              </div>
              <button
                id="btn-export-journal-csv"
                onClick={handleExportJournal}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Employee Master Compensation Roster</h4>
                <p className="text-[11px] text-slate-500">
                  Employee roles, hourly/salary rates, W-4 tax filing parameters, and banking accounts.
                </p>
              </div>
              <button
                id="btn-export-roster-csv"
                onClick={handleExportEmployeeRoster}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Tax Liability Accrual Schedule</h4>
                <p className="text-[11px] text-slate-500">
                  Quarterly Form 941 and state withholding reconciliation schedule.
                </p>
              </div>
              <button
                id="btn-export-tax-sched-csv"
                onClick={handleExportTaxReport}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
