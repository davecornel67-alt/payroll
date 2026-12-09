import React, { useState, useMemo } from 'react';
import {
  CircleDollarSign,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Users,
  ShieldCheck,
  Building,
  DollarSign,
  Calendar,
  Sparkles,
  Clock,
  Receipt,
  Tag,
  CreditCard,
  PlusCircle,
  X,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { calculatePaycheck, formatCurrency } from '../utils/payrollCalculator';
import { DeductionItem, PayFrequency } from '../types/payroll';

interface EmployeePayrollAdjustment {
  regularHours?: number;
  overtimeHours?: number; // 1.5x Standard Overtime
  doubleOvertimeHours?: number; // 2.0x Sunday/Holiday Overtime
  bonus?: number;
  commission?: number;
  customPreTaxDeductions?: number;
  customPostTaxDeductions?: number;
  customDeductionsList?: DeductionItem[];
  deductionNotes?: string;
}

export const RunPayrollWizard: React.FC = () => {
  const {
    employees,
    companySettings,
    getEmployeeHoursForPeriod,
    processPayRun,
    setActiveTab,
  } = usePayroll();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Period inputs
  const [periodName, setPeriodName] = useState<string>('Bi-Weekly Pay Cycle 18');
  const [periodStart, setPeriodStart] = useState<string>('2026-09-01');
  const [periodEnd, setPeriodEnd] = useState<string>('2026-09-15');
  const [paymentDate, setPaymentDate] = useState<string>('2026-09-18');
  const [payFrequency, setPayFrequency] = useState<PayFrequency>('biweekly');
  const [notes, setNotes] = useState<string>('Regular scheduled direct deposit batch.');

  // Deductions Adjustment Modal State for Step 2
  const [selectedDeductionsEmpId, setSelectedDeductionsEmpId] = useState<string | null>(null);
  const [newCycleDedName, setNewCycleDedName] = useState('');
  const [newCycleDedAmount, setNewCycleDedAmount] = useState<number | ''>('');
  const [newCycleDedType, setNewCycleDedType] = useState<'pre_tax' | 'post_tax'>('post_tax');
  const [newCycleDedCategory, setNewCycleDedCategory] = useState<'loan' | 'union' | 'garnishment' | 'retirement' | 'medical' | 'other'>('loan');

  // Custom adjustments per employee: { [empId]: { regularHours, overtimeHours, doubleOvertimeHours, bonus, commission, customPreTaxDeductions, customPostTaxDeductions, customDeductionsList } }
  const [customAdjustments, setCustomAdjustments] = useState<Record<string, EmployeePayrollAdjustment>>(() => {
    const initial: Record<string, EmployeePayrollAdjustment> = {};
    employees.forEach((emp) => {
      const timesheetHours = getEmployeeHoursForPeriod(emp.id, '2026-09-01', '2026-09-15');
      if (emp.payType === 'hourly') {
        initial[emp.id] = {
          regularHours: timesheetHours.regular > 0 ? timesheetHours.regular : 80,
          overtimeHours: timesheetHours.overtime || 0,
          doubleOvertimeHours: timesheetHours.doubleOvertime || 0,
          bonus: 0,
          commission: 0,
          customPreTaxDeductions: 0,
          customPostTaxDeductions: 0,
          customDeductionsList: emp.customDeductions ? emp.customDeductions.map(d => ({ ...d })) : [],
        };
      } else {
        initial[emp.id] = {
          regularHours: 80,
          overtimeHours: timesheetHours.overtime || 0,
          doubleOvertimeHours: timesheetHours.doubleOvertime || 0,
          bonus: 0,
          commission: 0,
          customPreTaxDeductions: 0,
          customPostTaxDeductions: 0,
          customDeductionsList: emp.customDeductions ? emp.customDeductions.map(d => ({ ...d })) : [],
        };
      }
    });
    return initial;
  });

  const handleAdjustmentChange = (
    empId: string,
    field: keyof EmployeePayrollAdjustment,
    value: number | string | DeductionItem[]
  ) => {
    setCustomAdjustments((prev) => ({
      ...prev,
      [empId]: {
        ...prev[empId],
        [field]: typeof value === 'number' ? Math.max(0, value) : value,
      },
    }));
  };

  // Real-time calculated items
  const calculatedItems = useMemo(() => {
    return employees
      .filter((e) => e.status !== 'terminated')
      .map((emp) => {
        const adj = customAdjustments[emp.id] || {};
        return calculatePaycheck({
          employee: emp,
          regularHours: adj.regularHours !== undefined ? adj.regularHours : (emp.payType === 'hourly' ? 80 : 80),
          overtimeHours: adj.overtimeHours || 0,
          doubleOvertimeHours: adj.doubleOvertimeHours || 0,
          bonus: adj.bonus || 0,
          commission: adj.commission || 0,
          customPreTaxDeductions: adj.customPreTaxDeductions || 0,
          customPostTaxDeductions: adj.customPostTaxDeductions || 0,
          customDeductionsList: adj.customDeductionsList,
          settings: companySettings,
        });
      });
  }, [employees, customAdjustments, companySettings]);

  // Aggregate totals
  const totalGross = calculatedItems.reduce((acc, i) => acc + i.grossPay, 0);
  const totalRegularOvertimeHours = calculatedItems.reduce((acc, i) => acc + (i.regularOvertimeHours || 0), 0);
  const totalDoubleOvertimeHours = calculatedItems.reduce((acc, i) => acc + (i.doubleOvertimeHours || 0), 0);
  const totalOvertimePay = calculatedItems.reduce((acc, i) => acc + i.overtimePay, 0);
  const totalPreTaxDeductions = calculatedItems.reduce((acc, i) => acc + i.totalPreTaxDeductions, 0);
  const totalPostTaxDeductions = calculatedItems.reduce((acc, i) => acc + (i.postTaxDeductions || 0), 0);
  const totalAllDeductions = totalPreTaxDeductions + totalPostTaxDeductions;
  const totalEmployeeTaxes = calculatedItems.reduce((acc, i) => acc + i.totalEmployeeTaxes, 0);
  const totalNetPay = calculatedItems.reduce((acc, i) => acc + i.netPay, 0);
  const totalEmployerTaxes = calculatedItems.reduce((acc, i) => acc + i.totalEmployerTaxes, 0);
  const totalPayrollCost = calculatedItems.reduce((acc, i) => acc + i.totalEmployerCost, 0);

  const handleFinalize = () => {
    processPayRun({
      periodName,
      periodStart,
      periodEnd,
      paymentDate,
      payFrequency,
      notes,
      customInputs: customAdjustments,
    });
    setActiveTab('payslips');
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Payroll Processing Engine
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Process Pay Run: {periodName}
            </h2>
            <p className="text-xs text-slate-500">
              Calculate wages, withholdings, pre-tax deductions, and disburse payslips.
            </p>
          </div>

          {/* Stepper Navigation */}
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                step === 1
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span>1. Hours & Wages</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                step === 2
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span>2. Deductions & Taxes</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                step === 3
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span>3. Review & Disburse</span>
            </div>
          </div>
        </div>
      </div>

      {/* STEP 1: Hours & Compensation */}
      {step === 1 && (
        <div className="space-y-6">
          {/* Period Details Configuration */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Pay Period Schedule & Parameters
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Pay Run Description
                </label>
                <input
                  type="text"
                  value={periodName}
                  onChange={(e) => setPeriodName(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Period Start Date
                </label>
                <input
                  type="date"
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Period End Date
                </label>
                <input
                  type="date"
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Pay / Direct Deposit Date
                </label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none font-semibold text-emerald-700"
                />
              </div>
            </div>
          </div>

          {/* Overtime & Hours Accrual Summary Banner */}
          <div className="bg-gradient-to-r from-amber-50/90 to-purple-50/80 border border-amber-200/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shadow-2xs">
                <Clock className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <span>Overtime & Premium Rate Parameters</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Active Rules
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  1.5x standard overtime for shifts exceeding 40h/week &bull; 2.0x double overtime for Sunday &amp; statutory public holidays.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs">
              <div className="text-right">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">1.5x Normal OT</span>
                <span className="font-mono font-bold text-amber-900 text-sm">
                  {totalRegularOvertimeHours.toFixed(1)} hrs
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">2.0x Double OT</span>
                <span className="font-mono font-bold text-purple-900 text-sm">
                  {totalDoubleOvertimeHours.toFixed(1)} hrs
                </span>
              </div>
              <div className="text-right pl-4 border-l border-slate-200">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Total Overtime Pay</span>
                <span className="font-mono font-bold text-amber-900 text-base">
                  {formatCurrency(totalOvertimePay, companySettings.currencySymbol)}
                </span>
              </div>
            </div>
          </div>

          {/* Employee Hours Review Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Employee Compensation & Hours Adjustment
                </h3>
                <p className="text-xs text-slate-500">
                  Timesheet hours are auto-imported. You can adjust regular hours, 1.5x overtime, 2.0x double overtime, or bonuses inline.
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500">Projected Gross:</span>
                <span className="ml-2 font-mono font-bold text-slate-900 text-sm">
                  {formatCurrency(totalGross, companySettings.currencySymbol)}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              {calculatedItems.length === 0 ? (
                <div className="p-10 text-center">
                  <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-sm font-bold text-slate-800">No active employees found to pay</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                    Your new payroll booking currently has 0 employees. Register employees first before processing payroll.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('employees')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Go to Employees &amp; Add Staff</span>
                  </button>
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Pay Rate &amp; OT Multipliers</th>
                    <th className="py-3 px-4 text-center">Regular Hours</th>
                    <th className="py-3 px-4 text-center">1.5x Overtime</th>
                    <th className="py-3 px-4 text-center">2.0x Double OT</th>
                    <th className="py-3 px-4 text-center">Bonus ({companySettings.currencySymbol})</th>
                    <th className="py-3 px-4 text-center">Commission ({companySettings.currencySymbol})</th>
                    <th className="py-3 px-4 text-right">Computed Gross</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calculatedItems.map((item) => {
                    const emp = employees.find((e) => e.id === item.employeeId)!;
                    const adj = customAdjustments[emp.id] || {};
                    const hourlyRate = emp.payType === 'hourly' ? emp.payRate : emp.payRate / 2080;
                    const otRate15 = hourlyRate * (emp.overtimeMultiplier || 1.5);
                    const otRate20 = hourlyRate * (emp.doubleOvertimeMultiplier || 2.0);

                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-7 h-7 rounded-full text-white font-bold flex items-center justify-center text-[10px] ${
                                emp.avatarColor || 'bg-slate-600'
                              }`}
                            >
                              {emp.firstName[0]}
                              {emp.lastName[0]}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {emp.firstName} {emp.lastName}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {emp.department} &bull; {emp.role}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div>
                            <span className="font-mono text-slate-800 font-semibold">
                              {emp.payType === 'hourly'
                                ? `${formatCurrency(emp.payRate, companySettings.currencySymbol)}/hr`
                                : `${formatCurrency(emp.payRate, companySettings.currencySymbol)}/yr`}
                            </span>
                            <span className="ml-1 text-[10px] uppercase font-semibold text-slate-400">
                              ({emp.payType})
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            1.5x: {formatCurrency(otRate15, companySettings.currencySymbol)} &bull; 2.0x: {formatCurrency(otRate20, companySettings.currencySymbol)}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          {emp.payType === 'hourly' ? (
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              value={adj.regularHours !== undefined ? adj.regularHours : 80}
                              onChange={(e) =>
                                handleAdjustmentChange(
                                  emp.id,
                                  'regularHours',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-20 text-center font-mono text-xs border border-slate-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                            />
                          ) : (
                            <span className="font-mono text-slate-500">80.0 (Salaried)</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={adj.overtimeHours || 0}
                            onChange={(e) =>
                              handleAdjustmentChange(
                                emp.id,
                                'overtimeHours',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className={`w-16 text-center font-mono text-xs border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-900 ${
                              (adj.overtimeHours || 0) > 0
                                ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                                : 'border-slate-300 bg-white'
                            }`}
                          />
                        </td>

                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={adj.doubleOvertimeHours || 0}
                            onChange={(e) =>
                              handleAdjustmentChange(
                                emp.id,
                                'doubleOvertimeHours',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className={`w-16 text-center font-mono text-xs border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-900 ${
                              (adj.doubleOvertimeHours || 0) > 0
                                ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold'
                                : 'border-slate-300 bg-white'
                            }`}
                          />
                        </td>

                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            step="50"
                            min="0"
                            placeholder="0"
                            value={adj.bonus || ''}
                            onChange={(e) =>
                              handleAdjustmentChange(
                                emp.id,
                                'bonus',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-20 text-center font-mono text-xs border border-slate-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                          />
                        </td>

                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            step="50"
                            min="0"
                            placeholder="0"
                            value={adj.commission || ''}
                            onChange={(e) =>
                              handleAdjustmentChange(
                                emp.id,
                                'commission',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-20 text-center font-mono text-xs border border-slate-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                          />
                        </td>

                        <td className="py-3 px-4 text-right font-mono">
                          <div className="font-bold text-slate-900">
                            {formatCurrency(item.grossPay, companySettings.currencySymbol)}
                          </div>
                          {item.overtimePay > 0 && (
                            <div className="text-[10px] text-amber-700 font-semibold">
                              incl. {formatCurrency(item.overtimePay, companySettings.currencySymbol)} OT
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {calculatedItems.length} active employees included in this cycle.
              </span>

              <button
                id="btn-goto-step-2"
                onClick={() => setStep(2)}
                disabled={calculatedItems.length === 0}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                <span>Continue to Deductions & Taxes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Deductions & Taxes Breakdown */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Summary Strip (6 Metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Total Gross</span>
              <div className="text-base font-bold text-slate-900 font-mono mt-1 truncate">
                {formatCurrency(totalGross, companySettings.currencySymbol)}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-blue-200 bg-blue-50/20 shadow-xs">
              <span className="text-xs text-blue-800 font-medium">Pre-Tax Deduct.</span>
              <div className="text-base font-bold text-blue-700 font-mono mt-1 truncate">
                -{formatCurrency(totalPreTaxDeductions, companySettings.currencySymbol)}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Employee Taxes</span>
              <div className="text-base font-bold text-rose-600 font-mono mt-1 truncate">
                -{formatCurrency(totalEmployeeTaxes, companySettings.currencySymbol)}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs">
              <span className="text-xs text-amber-800 font-medium">Post-Tax Deduct.</span>
              <div className="text-base font-bold text-amber-700 font-mono mt-1 truncate">
                -{formatCurrency(totalPostTaxDeductions, companySettings.currencySymbol)}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 shadow-xs">
              <span className="text-xs text-emerald-800 font-medium">Total Net Pay</span>
              <div className="text-base font-bold text-emerald-700 font-mono mt-1 truncate">
                {formatCurrency(totalNetPay, companySettings.currencySymbol)}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Employer Cost</span>
              <div className="text-base font-bold text-indigo-700 font-mono mt-1 truncate">
                {formatCurrency(totalPayrollCost, companySettings.currencySymbol)}
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Withholding &amp; Deduction Breakdown by Employee
                </h3>
                <p className="text-xs text-slate-500">
                  Review pre-tax pension &amp; medical deductions, statutory PAYE/FIT tax withholdings, and post-tax loan/advance repayments.
                </p>
              </div>
              <span className="text-xs text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                Click <span className="font-semibold text-slate-800">Adjust Deductions</span> to modify or add employee deductions
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4 text-right">Gross Pay</th>
                    <th className="py-3 px-4 text-right">Pre-Tax Deductions</th>
                    <th className="py-3 px-4 text-right">Taxes Withheld</th>
                    <th className="py-3 px-4 text-right">Post-Tax Deductions</th>
                    <th className="py-3 px-4 text-right font-bold text-emerald-700">Net Take-Home</th>
                    <th className="py-3 px-4 text-center">Deduction Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calculatedItems.map((item) => {
                    const emp = employees.find((e) => e.id === item.employeeId);
                    const adj = customAdjustments[item.employeeId] || {};
                    const customDedCount = (adj.customDeductionsList || []).length;
                    const hasDeductionOverrides = (adj.customPreTaxDeductions || 0) > 0 || (adj.customPostTaxDeductions || 0) > 0 || customDedCount > 0;

                    return (
                      <tr key={item.employeeId} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {item.employeeName}
                          <div className="text-[10px] text-slate-400 font-normal">
                            {item.department} &bull; {emp?.role}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-slate-900 font-medium">
                          {formatCurrency(item.grossPay, companySettings.currencySymbol)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-blue-700">
                          <div>
                            -{formatCurrency(item.totalPreTaxDeductions, companySettings.currencySymbol)}
                          </div>
                          {(item.itemizedPreTaxDeductions || []).length > 0 && (
                            <div className="text-[10px] text-slate-400 font-sans">
                              {item.itemizedPreTaxDeductions?.length} item{(item.itemizedPreTaxDeductions?.length || 0) > 1 ? 's' : ''} (Pension/Med)
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-rose-600">
                          <div>
                            -{formatCurrency(item.totalEmployeeTaxes, companySettings.currencySymbol)}
                          </div>
                          <div className="text-[10px] text-slate-400 font-sans">
                            FIT: {formatCurrency(item.federalIncomeTax, companySettings.currencySymbol)} &bull; FICA: {formatCurrency(item.socialSecurityTax + item.medicareTax, companySettings.currencySymbol)}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-amber-700">
                          <div>
                            {item.postTaxDeductions > 0
                              ? `-${formatCurrency(item.postTaxDeductions, companySettings.currencySymbol)}`
                              : '0.00'}
                          </div>
                          {(item.itemizedPostTaxDeductions || []).length > 0 && (
                            <div className="text-[10px] text-slate-400 font-sans">
                              {item.itemizedPostTaxDeductions?.length} item{(item.itemizedPostTaxDeductions?.length || 0) > 1 ? 's' : ''} (Loans/Union)
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                          {formatCurrency(item.netPay, companySettings.currencySymbol)}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedDeductionsEmpId(item.employeeId)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer border ${
                              hasDeductionOverrides
                                ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                            <span>Adjust Deductions</span>
                            {hasDeductionOverrides && (
                              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Hours &amp; Overtime</span>
              </button>

              <button
                id="btn-goto-step-3"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                <span>Continue to Authorization &amp; Disbursement</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Deductions Modal for Selected Employee */}
          {selectedDeductionsEmpId && (() => {
            const emp = employees.find((e) => e.id === selectedDeductionsEmpId)!;
            const calc = calculatedItems.find((i) => i.employeeId === selectedDeductionsEmpId)!;
            const adj = customAdjustments[emp.id] || {};
            const activeList = adj.customDeductionsList || [];

            return (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Adjust Deductions: {emp.firstName} {emp.lastName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {emp.role} &bull; {emp.department} &bull; Gross: <span className="font-mono font-bold text-slate-800">{formatCurrency(calc.grossPay, companySettings.currencySymbol)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDeductionsEmpId(null)}
                      className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Quick Adjustments */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-200">
                      <label className="block text-xs font-bold text-blue-900 mb-1">
                        Additional Pre-Tax Deduction ({companySettings.currencySymbol})
                      </label>
                      <p className="text-[10px] text-blue-700 mb-2">
                        Reduces taxable gross before taxes are calculated (voluntary pension, medical aid).
                      </p>
                      <input
                        type="number"
                        min="0"
                        step="10"
                        placeholder="0.00"
                        value={adj.customPreTaxDeductions || ''}
                        onChange={(e) =>
                          handleAdjustmentChange(emp.id, 'customPreTaxDeductions', parseFloat(e.target.value) || 0)
                        }
                        className="w-full text-xs border border-blue-300 rounded-lg p-2 font-mono bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200">
                      <label className="block text-xs font-bold text-amber-900 mb-1">
                        Additional Post-Tax Deduction ({companySettings.currencySymbol})
                      </label>
                      <p className="text-[10px] text-amber-700 mb-2">
                        Deducted from net pay after taxes (staff loan repayment, salary advance, union).
                      </p>
                      <input
                        type="number"
                        min="0"
                        step="10"
                        placeholder="0.00"
                        value={adj.customPostTaxDeductions || ''}
                        onChange={(e) =>
                          handleAdjustmentChange(emp.id, 'customPostTaxDeductions', parseFloat(e.target.value) || 0)
                        }
                        className="w-full text-xs border border-amber-300 rounded-lg p-2 font-mono bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-600"
                      />
                    </div>
                  </div>

                  {/* Active Custom Deduction Items for this Pay Run */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800">
                        Itemized Deductions for this Pay Cycle
                      </h4>
                      <span className="text-[11px] font-mono text-slate-500">
                        {activeList.length} item{activeList.length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    {activeList.length > 0 ? (
                      <div className="space-y-1.5">
                        {activeList.map((ded) => (
                          <div
                            key={ded.id}
                            className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  ded.type === 'pre_tax'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {ded.type === 'pre_tax' ? 'Pre-Tax' : 'Post-Tax'}
                              </span>
                              <span className="font-semibold text-slate-800">{ded.name}</span>
                              {ded.category && (
                                <span className="text-[11px] text-slate-400 capitalize">({ded.category})</span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900">
                                {formatCurrency(ded.amount, companySettings.currencySymbol)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = activeList.filter((d) => d.id !== ded.id);
                                  handleAdjustmentChange(emp.id, 'customDeductionsList', updated);
                                }}
                                className="text-slate-400 hover:text-rose-600 p-0.5 transition cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic text-center py-2">
                        No itemized deductions added yet for this employee.
                      </p>
                    )}

                    {/* Add Item Form */}
                    <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Loan Recovery, Uniform Advance"
                        value={newCycleDedName}
                        onChange={(e) => setNewCycleDedName(e.target.value)}
                        className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-800 flex-1 min-w-[130px] focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />

                      <select
                        value={newCycleDedType}
                        onChange={(e) => setNewCycleDedType(e.target.value as 'pre_tax' | 'post_tax')}
                        className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                      >
                        <option value="post_tax">Post-Tax</option>
                        <option value="pre_tax">Pre-Tax</option>
                      </select>

                      <select
                        value={newCycleDedCategory}
                        onChange={(e) => setNewCycleDedCategory(e.target.value as any)}
                        className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                      >
                        <option value="loan">Staff Loan</option>
                        <option value="union">Union Dues</option>
                        <option value="garnishment">Garnishment</option>
                        <option value="retirement">Retirement</option>
                        <option value="medical">Medical</option>
                        <option value="other">Other</option>
                      </select>

                      <input
                        type="number"
                        placeholder="Amount"
                        min="0"
                        step="10"
                        value={newCycleDedAmount}
                        onChange={(e) => setNewCycleDedAmount(e.target.value ? parseFloat(e.target.value) : '')}
                        className="w-20 text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (!newCycleDedName.trim() || !newCycleDedAmount || Number(newCycleDedAmount) <= 0) return;
                          const newItem: DeductionItem = {
                            id: `cd-${Date.now().toString().slice(-5)}`,
                            name: newCycleDedName.trim(),
                            type: newCycleDedType,
                            category: newCycleDedCategory,
                            amount: Number(newCycleDedAmount),
                          };
                          handleAdjustmentChange(emp.id, 'customDeductionsList', [...activeList, newItem]);
                          setNewCycleDedName('');
                          setNewCycleDedAmount('');
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        + Add Item
                      </button>
                    </div>
                  </div>

                  {/* Deduction Memo */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Deduction Memo / Internal Reference
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Approved repayment installment 2 of 4"
                      value={adj.deductionNotes || ''}
                      onChange={(e) => handleAdjustmentChange(emp.id, 'deductionNotes', e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  {/* Summary of Impact */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-emerald-800 font-semibold block">
                        Updated Take-Home Net Pay
                      </span>
                      <span className="text-[11px] text-emerald-700">
                        Reflects all gross earnings, pre-tax deductions, statutory taxes, and post-tax deductions.
                      </span>
                    </div>
                    <div className="font-mono text-xl font-extrabold text-emerald-700">
                      {formatCurrency(calc.netPay, companySettings.currencySymbol)}
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedDeductionsEmpId(null)}
                      className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Done / Close
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* STEP 3: Review & Final Direct Deposit Disbursement */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Ready to Authorize Pay Run Disbursement
                </h3>
                <p className="text-xs text-slate-500">
                  Review the final disbursements, overtime allocations, and deduction schedules before authorizing Direct Deposit ACH.
                </p>
              </div>

              {/* Settlement Summary Card */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-3">
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Company Legal Entity</span>
                  <span className="font-semibold text-slate-900">{companySettings.legalEntityName}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Pay Period</span>
                  <span className="font-mono text-slate-800">{periodStart} to {periodEnd}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Disbursement Value Date</span>
                  <span className="font-mono font-bold text-emerald-700">{paymentDate}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Employees Paid</span>
                  <span className="font-semibold text-slate-900">{calculatedItems.length} Enrolled</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Total Gross Wages</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatCurrency(totalGross, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Total Overtime Pay Included</span>
                  <span className="font-mono font-semibold text-amber-700">
                    +{formatCurrency(totalOvertimePay, companySettings.currencySymbol)} ({totalRegularOvertimeHours.toFixed(1)}h 1.5x, {totalDoubleOvertimeHours.toFixed(1)}h 2.0x)
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Total Pre-Tax Deductions (Pension/Medical)</span>
                  <span className="font-mono font-semibold text-blue-700">
                    -{formatCurrency(totalPreTaxDeductions, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Employee Statutory Taxes (FIT, FICA, State)</span>
                  <span className="font-mono font-semibold text-rose-600">
                    -{formatCurrency(totalEmployeeTaxes, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Total Post-Tax Deductions (Loans/Union/Garnishments)</span>
                  <span className="font-mono font-semibold text-amber-700">
                    -{formatCurrency(totalPostTaxDeductions, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200 bg-emerald-50/60 p-2.5 rounded-lg border-emerald-200">
                  <span className="text-emerald-900 font-bold">Total Net Pay Transferred to Staff</span>
                  <span className="font-mono font-extrabold text-emerald-700 text-lg">
                    {formatCurrency(totalNetPay, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2 border-b border-slate-200">
                  <span className="text-slate-600">Employer Tax Burden (FICA, FUTA, SUTA)</span>
                  <span className="font-mono font-semibold text-indigo-700">
                    +{formatCurrency(totalEmployerTaxes, companySettings.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pt-1">
                  <span className="font-bold text-slate-900">Total Company Payroll Cost</span>
                  <span className="font-mono font-bold text-slate-900 text-base">
                    {formatCurrency(totalPayrollCost, companySettings.currencySymbol)}
                  </span>
                </div>
              </div>

              {/* Compliance Checklist */}
              <div className="space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Direct Deposit ACH batch formatted according to NACHA guidelines.
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Federal (FIT, FICA) and State tax reserves will be automatically journaled.
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Official electronic payslips will be immediately generated and made available to employees.
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Batch Reference Memo / Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Review Taxes</span>
                </button>

                <button
                  id="btn-authorize-payroll-final"
                  onClick={handleFinalize}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-md cursor-pointer"
                >
                  <CircleDollarSign className="w-5 h-5" />
                  <span>Authorize & Disburse Payroll</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
