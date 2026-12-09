import React from 'react';
import {
  X,
  Printer,
  Download,
  Building2,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Calendar,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { Payslip } from '../types/payroll';
import { formatCurrency, formatHours, exportToCSV } from '../utils/payrollCalculator';

interface PayslipModalProps {
  payslip: Payslip;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({ payslip, onClose }) => {
  const { companySettings } = usePayroll();
  const { calculation: c, ytd } = payslip;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadStubCSV = () => {
    const data = [
      { Category: 'Company', Item: 'Legal Name', Amount: companySettings.legalEntityName },
      { Category: 'Company', Item: 'EIN', Amount: companySettings.ein },
      { Category: 'Employee', Item: 'Name', Amount: payslip.employeeName },
      { Category: 'Employee', Item: 'Role', Amount: payslip.employeeRole },
      { Category: 'Employee', Item: 'Department', Amount: payslip.employeeDepartment },
      { Category: 'Period', Item: 'Start Date', Amount: payslip.periodStart },
      { Category: 'Period', Item: 'End Date', Amount: payslip.periodEnd },
      { Category: 'Period', Item: 'Payment Date', Amount: payslip.paymentDate },
      { Category: 'Earnings', Item: 'Regular Pay', Amount: c.regularPay.toFixed(2) },
      { Category: 'Earnings', Item: 'Overtime Pay', Amount: c.overtimePay.toFixed(2) },
      { Category: 'Earnings', Item: 'Bonus/Commission', Amount: (c.bonus + c.commission).toFixed(2) },
      { Category: 'Earnings', Item: 'Total Gross Pay', Amount: c.grossPay.toFixed(2) },
      { Category: 'Pre-Tax Deductions', Item: '401(k) Retirement', Amount: c.preTax401k.toFixed(2) },
      { Category: 'Pre-Tax Deductions', Item: 'Health Insurance', Amount: c.preTaxHealth.toFixed(2) },
      { Category: 'Pre-Tax Deductions', Item: 'Dental & Vision', Amount: (c.preTaxDental + c.preTaxVision).toFixed(2) },
      { Category: 'Pre-Tax Deductions', Item: 'Total Deductions', Amount: c.totalPreTaxDeductions.toFixed(2) },
      { Category: 'Taxes Withheld', Item: 'Federal Income Tax', Amount: c.federalIncomeTax.toFixed(2) },
      { Category: 'Taxes Withheld', Item: 'Social Security (6.2%)', Amount: c.socialSecurityTax.toFixed(2) },
      { Category: 'Taxes Withheld', Item: 'Medicare (1.45%)', Amount: c.medicareTax.toFixed(2) },
      { Category: 'Taxes Withheld', Item: 'State Income Tax', Amount: c.stateIncomeTax.toFixed(2) },
      { Category: 'Taxes Withheld', Item: 'Total Employee Taxes', Amount: c.totalEmployeeTaxes.toFixed(2) },
      { Category: 'Net Pay', Item: 'Take-Home Direct Deposit', Amount: c.netPay.toFixed(2) },
      { Category: 'YTD', Item: 'Year-to-Date Gross', Amount: ytd.grossPay.toFixed(2) },
      { Category: 'YTD', Item: 'Year-to-Date Taxes', Amount: ytd.taxes.toFixed(2) },
      { Category: 'YTD', Item: 'Year-to-Date Net', Amount: ytd.netPay.toFixed(2) },
    ];
    exportToCSV(`payslip_${payslip.employeeName.replace(/\s+/g, '_')}_${payslip.paymentDate}.csv`, data);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Action Header (Hidden on print) */}
        <div className="no-print bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="font-semibold text-sm">Official Earnings Statement & Pay Stub</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-print-payslip"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              id="btn-download-payslip-csv"
              onClick={handleDownloadStubCSV}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <button
              id="btn-close-payslip"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Pay Stub Document */}
        <div id="printable-payslip" className="p-8 text-slate-900 bg-white space-y-6">
          {/* Header Row */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-6 h-6 text-slate-800" />
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {companySettings.companyName}
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {companySettings.address}, {companySettings.city}, {companySettings.state} {companySettings.zip}
              </p>
              <p className="text-xs text-slate-500">
                Employer Identification No. (EIN): <span className="font-mono font-medium text-slate-700">{companySettings.ein}</span>
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block px-2.5 py-1 rounded bg-slate-100 text-slate-800 font-mono text-xs font-bold uppercase tracking-wider">
                Earnings Statement
              </span>
              <div className="mt-2 text-xs text-slate-600 space-y-0.5">
                <div>
                  Advice No: <span className="font-mono font-semibold">{payslip.id}</span>
                </div>
                <div>
                  Payment Date: <span className="font-mono font-bold text-slate-900">{payslip.paymentDate}</span>
                </div>
                <div>
                  Pay Period: <span className="font-mono">{payslip.periodStart} to {payslip.periodEnd}</span>
                </div>
                <div>
                  Frequency: <span className="capitalize">{payslip.payFrequency}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Employee & Payment Method Strip */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <div className="text-slate-400 font-medium uppercase text-[10px] tracking-wider mb-1">
                Employee Information
              </div>
              <div className="font-bold text-slate-900 text-sm">{payslip.employeeName}</div>
              <div className="text-slate-600">{payslip.employeeRole} &bull; {payslip.employeeDepartment}</div>
              <div className="text-slate-500 mt-1">SSN: <span className="font-mono">***-**-{payslip.ssnLast4}</span></div>
              <div className="text-slate-500">ID: <span className="font-mono">{payslip.employeeId}</span></div>
            </div>

            <div>
              <div className="text-slate-400 font-medium uppercase text-[10px] tracking-wider mb-1">
                Disbursement Account & Routing
              </div>
              <div className="flex items-center gap-2 text-slate-800 font-medium">
                <CreditCard className="w-4 h-4 text-slate-500" />
                <span>{payslip.paymentMethod}</span>
              </div>
              <div className="text-slate-500 mt-1">
                Account Number: <span className="font-mono">********{payslip.bankAccountLast4}</span>
              </div>
              <div className="inline-flex items-center gap-1 mt-2 text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>ACH Electronic Transfer Confirmed</span>
              </div>
            </div>
          </div>

          {/* Earnings Breakdown Table */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-200 pb-1">
              1. Earnings & Compensations
            </h4>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Description</th>
                  <th className="py-2 px-3 text-right">Hours</th>
                  <th className="py-2 px-3 text-right">Rate</th>
                  <th className="py-2 px-3 text-right">Current Amount</th>
                  <th className="py-2 px-3 text-right">YTD Gross</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                <tr>
                  <td className="py-2 px-3 font-sans text-slate-800">Regular Pay</td>
                  <td className="py-2 px-3 text-right">{c.regularHours.toFixed(1)}</td>
                  <td className="py-2 px-3 text-right">{formatCurrency(c.baseRate, companySettings.currencySymbol)}</td>
                  <td className="py-2 px-3 text-right font-semibold">{formatCurrency(c.regularPay, companySettings.currencySymbol)}</td>
                  <td className="py-2 px-3 text-right text-slate-500">{formatCurrency(ytd.grossPay, companySettings.currencySymbol)}</td>
                </tr>
                {((c.regularOvertimeHours || 0) > 0 || (c.overtimeHours > 0 && !c.doubleOvertimeHours)) && (
                  <tr>
                    <td className="py-2 px-3 font-sans text-amber-800 font-medium">Standard Overtime (1.5x)</td>
                    <td className="py-2 px-3 text-right text-amber-800 font-bold">
                      {(c.regularOvertimeHours !== undefined ? c.regularOvertimeHours : c.overtimeHours).toFixed(1)}
                    </td>
                    <td className="py-2 px-3 text-right">{formatCurrency(c.baseRate * 1.5, companySettings.currencySymbol)}</td>
                    <td className="py-2 px-3 text-right font-semibold text-amber-800">
                      {formatCurrency(c.regularOvertimePay !== undefined ? c.regularOvertimePay : c.overtimePay, companySettings.currencySymbol)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-500">&mdash;</td>
                  </tr>
                )}
                {(c.doubleOvertimeHours || 0) > 0 && (
                  <tr>
                    <td className="py-2 px-3 font-sans text-purple-800 font-medium">Double Overtime (2.0x Sun/Hol)</td>
                    <td className="py-2 px-3 text-right text-purple-800 font-bold">{c.doubleOvertimeHours?.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(c.baseRate * 2.0, companySettings.currencySymbol)}</td>
                    <td className="py-2 px-3 text-right font-semibold text-purple-800">{formatCurrency(c.doubleOvertimePay || 0, companySettings.currencySymbol)}</td>
                    <td className="py-2 px-3 text-right text-slate-500">&mdash;</td>
                  </tr>
                )}
                {c.bonus > 0 && (
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-800">Discretionary Bonus</td>
                    <td className="py-2 px-3 text-right">&mdash;</td>
                    <td className="py-2 px-3 text-right">&mdash;</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatCurrency(c.bonus, companySettings.currencySymbol)}</td>
                    <td className="py-2 px-3 text-right text-slate-500">&mdash;</td>
                  </tr>
                )}
                {c.commission > 0 && (
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-800">Performance Commission</td>
                    <td className="py-2 px-3 text-right">&mdash;</td>
                    <td className="py-2 px-3 text-right">&mdash;</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatCurrency(c.commission, companySettings.currencySymbol)}</td>
                    <td className="py-2 px-3 text-right text-slate-500">&mdash;</td>
                  </tr>
                )}
                <tr className="bg-slate-50 font-bold font-sans border-t border-slate-200">
                  <td className="py-2 px-3 text-slate-900" colSpan={3}>Gross Earnings Total</td>
                  <td className="py-2 px-3 text-right font-mono text-slate-900">{formatCurrency(c.grossPay, companySettings.currencySymbol)}</td>
                  <td className="py-2 px-3 text-right font-mono text-slate-900">{formatCurrency(ytd.grossPay, companySettings.currencySymbol)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Deductions & Taxes Grid (3 Columns or Responsive Layout) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Pre-Tax Deductions */}
            <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-200 pb-1">
                2. Pre-Tax Deductions
              </h4>
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-white text-slate-500 border-b border-slate-200 font-sans">
                  <tr>
                    <th className="py-1.5 px-2">Item</th>
                    <th className="py-1.5 px-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {c.preTax401k > 0 && (
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-slate-700">Pension / 401(k)</td>
                      <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.preTax401k, companySettings.currencySymbol)}</td>
                    </tr>
                  )}
                  {c.preTaxHealth > 0 && (
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-slate-700">Medical Aid</td>
                      <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.preTaxHealth, companySettings.currencySymbol)}</td>
                    </tr>
                  )}
                  {c.preTaxDental > 0 && (
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-slate-700">Dental Cover</td>
                      <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.preTaxDental, companySettings.currencySymbol)}</td>
                    </tr>
                  )}
                  {c.preTaxVision > 0 && (
                    <tr>
                      <td className="py-1.5 px-2 font-sans text-slate-700">Vision Cover</td>
                      <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.preTaxVision, companySettings.currencySymbol)}</td>
                    </tr>
                  )}
                  {(c.itemizedPreTaxDeductions || []).filter(d => !['ded-pension', 'ded-medical', 'ded-dental', 'ded-vision'].includes(d.id)).map(d => (
                    <tr key={d.id}>
                      <td className="py-1.5 px-2 font-sans text-slate-700 truncate max-w-[120px]">{d.name}</td>
                      <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(d.amount, companySettings.currencySymbol)}</td>
                    </tr>
                  ))}
                  {c.totalPreTaxDeductions === 0 && (
                    <tr>
                      <td colSpan={2} className="py-2 text-center text-slate-400 font-sans italic text-[11px]">
                        No pre-tax deductions
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-100/70 font-bold font-sans border-t border-slate-200">
                    <td className="py-1.5 px-2 text-slate-900">Total Pre-Tax</td>
                    <td className="py-1.5 px-2 text-right font-mono text-blue-700">
                      -{formatCurrency(c.totalPreTaxDeductions, companySettings.currencySymbol)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Taxes Withheld */}
            <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-200 pb-1">
                3. Taxes Withheld
              </h4>
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-white text-slate-500 border-b border-slate-200 font-sans">
                  <tr>
                    <th className="py-1.5 px-2">Tax Description</th>
                    <th className="py-1.5 px-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1.5 px-2 font-sans text-slate-700">PAYE / Federal Tax</td>
                    <td className="py-1.5 px-2 text-right text-rose-700">-{formatCurrency(c.federalIncomeTax, companySettings.currencySymbol)}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-sans text-slate-700">Social Security (6.2%)</td>
                    <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.socialSecurityTax, companySettings.currencySymbol)}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-sans text-slate-700">Medicare (1.45%)</td>
                    <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.medicareTax, companySettings.currencySymbol)}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-sans text-slate-700">Regional / State Tax</td>
                    <td className="py-1.5 px-2 text-right text-slate-800">-{formatCurrency(c.stateIncomeTax, companySettings.currencySymbol)}</td>
                  </tr>
                  <tr className="bg-slate-100/70 font-bold font-sans border-t border-slate-200">
                    <td className="py-1.5 px-2 text-slate-900">Total Taxes</td>
                    <td className="py-1.5 px-2 text-right font-mono text-rose-700">
                      -{formatCurrency(c.totalEmployeeTaxes, companySettings.currencySymbol)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Post-Tax Deductions */}
            <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 border-b border-slate-200 pb-1">
                4. Post-Tax Deductions
              </h4>
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-white text-slate-500 border-b border-slate-200 font-sans">
                  <tr>
                    <th className="py-1.5 px-2">Deduction</th>
                    <th className="py-1.5 px-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(c.itemizedPostTaxDeductions || []).length > 0 ? (
                    c.itemizedPostTaxDeductions?.map((d) => (
                      <tr key={d.id}>
                        <td className="py-1.5 px-2 font-sans text-slate-700 truncate max-w-[120px]">{d.name}</td>
                        <td className="py-1.5 px-2 text-right text-amber-800">-{formatCurrency(d.amount, companySettings.currencySymbol)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} className="py-2 text-center text-slate-400 font-sans italic text-[11px]">
                        No post-tax deductions
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-100/70 font-bold font-sans border-t border-slate-200">
                    <td className="py-1.5 px-2 text-slate-900">Total Post-Tax</td>
                    <td className="py-1.5 px-2 text-right font-mono text-amber-700">
                      -{formatCurrency(c.postTaxDeductions || 0, companySettings.currencySymbol)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* NET PAY SUMMARY BOX */}
          <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase font-bold tracking-wider text-emerald-800">
                Net Pay Distribution
              </div>
              <div className="text-xs text-emerald-700 mt-0.5">
                Funds transmitted via Direct Deposit ACH to {payslip.paymentMethod}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-500 font-medium">Net Disbursed</div>
              <div className="text-3xl font-extrabold text-emerald-700 font-mono tracking-tight">
                {formatCurrency(c.netPay, companySettings.currencySymbol)}
              </div>
            </div>
          </div>

          {/* Footer Transparency & YTD */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
            <div>
              Employer Contributions (Paid by {companySettings.companyName}): FICA Match ({formatCurrency(c.employerSocialSecurity + c.employerMedicare, companySettings.currencySymbol)}), FUTA/SUTA ({formatCurrency(c.employerFuta + c.employerSuta, companySettings.currencySymbol)})
            </div>
            <div className="font-mono">
              YTD Net: {formatCurrency(ytd.netPay, companySettings.currencySymbol)} &bull; YTD Tax: {formatCurrency(ytd.taxes, companySettings.currencySymbol)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
