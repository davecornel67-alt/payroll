import React, { useState } from 'react';
import {
  FileText,
  Search,
  Printer,
  Download,
  Eye,
  CheckCircle,
  Filter,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { Payslip } from '../types/payroll';
import { formatCurrency, exportToCSV } from '../utils/payrollCalculator';
import { PayslipModal } from './PayslipModal';

export const PayslipsView: React.FC = () => {
  const { payslips, payRuns, employees, companySettings, selectedPayslip, setSelectedPayslip } = usePayroll();

  const [selectedRunId, setSelectedRunId] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const departments = Array.from(new Set(employees.map((e) => e.department)));

  const filteredSlips = payslips.filter((slip) => {
    if (selectedRunId !== 'all' && slip.payRunId !== selectedRunId) return false;
    if (selectedDept !== 'all' && slip.employeeDepartment !== selectedDept) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = slip.employeeName.toLowerCase().includes(q);
      const matchId = slip.id.toLowerCase().includes(q);
      const matchRole = slip.employeeRole.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchRole) return false;
    }

    return true;
  });

  const totalGross = filteredSlips.reduce((sum, s) => sum + s.calculation.grossPay, 0);
  const totalNet = filteredSlips.reduce((sum, s) => sum + s.calculation.netPay, 0);
  const totalTaxes = filteredSlips.reduce((sum, s) => sum + s.calculation.totalEmployeeTaxes, 0);
  const totalDeductions = filteredSlips.reduce((sum, s) => sum + s.calculation.totalPreTaxDeductions, 0);

  const handleExportAllFiltered = () => {
    const rows = filteredSlips.map((s) => ({
      'Payslip ID': s.id,
      'Pay Run ID': s.payRunId,
      'Employee Name': s.employeeName,
      'Role': s.employeeRole,
      'Department': s.employeeDepartment,
      'Payment Date': s.paymentDate,
      'Period Start': s.periodStart,
      'Period End': s.periodEnd,
      'Gross Pay': s.calculation.grossPay.toFixed(2),
      'Pre-Tax Deductions': s.calculation.totalPreTaxDeductions.toFixed(2),
      'Federal Tax': s.calculation.federalIncomeTax.toFixed(2),
      'Social Security': s.calculation.socialSecurityTax.toFixed(2),
      'Medicare': s.calculation.medicareTax.toFixed(2),
      'State Tax': s.calculation.stateIncomeTax.toFixed(2),
      'Total Taxes': s.calculation.totalEmployeeTaxes.toFixed(2),
      'Net Pay': s.calculation.netPay.toFixed(2),
      'YTD Gross': s.ytd.grossPay.toFixed(2),
      'YTD Net': s.ytd.netPay.toFixed(2),
      'Status': s.status,
    }));
    exportToCSV(`payslips_export_${selectedRunId}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Payslips & Earnings Statements
          </h2>
          <p className="text-sm text-slate-500">
            View, inspect, print, and export official earnings statements for all employee pay cycles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-export-payslips-csv"
            onClick={handleExportAllFiltered}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Roster CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Cards for Filtered Range */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Statements Count</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">
            {filteredSlips.length} Payslips
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Gross Paid</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">
            {formatCurrency(totalGross, companySettings.currencySymbol)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Taxes & Withholdings</span>
          <div className="text-xl font-bold text-rose-600 font-mono mt-1">
            {formatCurrency(totalTaxes, companySettings.currencySymbol)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 shadow-xs">
          <span className="text-xs text-emerald-800 font-medium">Total Net Take-Home</span>
          <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
            {formatCurrency(totalNet, companySettings.currencySymbol)}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Pay Run selector */}
          <select
            id="filter-payslip-run"
            value={selectedRunId}
            onChange={(e) => setSelectedRunId(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Pay Cycles ({payRuns.length})</option>
            {payRuns.map((run) => (
              <option key={run.id} value={run.id}>
                {run.periodName} ({run.paymentDate})
              </option>
            ))}
          </select>

          {/* Department selector */}
          <select
            id="filter-payslip-dept"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="search-payslips"
            type="text"
            placeholder="Search employee or payslip ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Table of Payslips */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Statement ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Pay Period</th>
                <th className="py-3 px-4">Disbursed Date</th>
                <th className="py-3 px-4 text-right">Gross Pay</th>
                <th className="py-3 px-4 text-right">Deductions</th>
                <th className="py-3 px-4 text-right">Taxes</th>
                <th className="py-3 px-4 text-right font-bold text-emerald-800">Net Take-Home</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSlips.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    No payslips found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredSlips.map((slip) => {
                  const emp = employees.find((e) => e.id === slip.employeeId);
                  return (
                    <tr key={slip.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-mono font-medium text-slate-600">
                        {slip.id}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-full text-white font-bold flex items-center justify-center text-[10px] ${
                              emp?.avatarColor || 'bg-slate-600'
                            }`}
                          >
                            {emp ? `${emp.firstName[0]}${emp.lastName[0]}` : 'U'}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{slip.employeeName}</div>
                            <div className="text-[11px] text-slate-400">
                              {slip.employeeDepartment} &bull; {slip.employeeRole}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {slip.periodStart} &mdash; {slip.periodEnd}
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {slip.paymentDate}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                        {formatCurrency(slip.calculation.grossPay, companySettings.currencySymbol)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        -{formatCurrency(slip.calculation.totalPreTaxDeductions, companySettings.currencySymbol)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-rose-600">
                        -{formatCurrency(slip.calculation.totalEmployeeTaxes, companySettings.currencySymbol)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                        {formatCurrency(slip.calculation.netPay, companySettings.currencySymbol)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                          <CheckCircle className="w-3 h-3" />
                          Paid
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          id={`btn-view-slip-${slip.id}`}
                          onClick={() => setSelectedPayslip(slip)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Pay Stub</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payslip Modal Component */}
      {selectedPayslip && (
        <PayslipModal
          payslip={selectedPayslip}
          onClose={() => setSelectedPayslip(null)}
        />
      )}
    </div>
  );
};
