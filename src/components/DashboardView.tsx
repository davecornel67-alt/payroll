import React from 'react';
import {
  DollarSign,
  Users,
  Clock,
  CheckCircle2,
  Calendar,
  ArrowRight,
  TrendingUp,
  FileCheck,
  AlertCircle,
  Building,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { formatCurrency, formatHours, exportToCSV } from '../utils/payrollCalculator';

export const DashboardView: React.FC = () => {
  const {
    employees,
    timeEntries,
    payRuns,
    payslips,
    companySettings,
    setActiveTab,
    approveTimeEntry,
    setSelectedPayslip,
  } = usePayroll();

  const lastPayRun = payRuns.length > 0 ? payRuns[0] : null;
  const pendingEntries = timeEntries.filter((t) => t.status === 'pending');
  const activeEmployees = employees.filter((e) => e.status === 'active');
  const hourlyCount = activeEmployees.filter((e) => e.payType === 'hourly').length;
  const salaryCount = activeEmployees.filter((e) => e.payType === 'salary').length;

  const pendingHoursTotal = pendingEntries.reduce(
    (sum, e) => sum + e.regularHours + e.overtimeHours + e.ptoHours,
    0
  );

  // Department cost breakdown from the most recent pay run
  const departmentBreakdown = React.useMemo(() => {
    if (!lastPayRun) return [];
    const map = new Map<string, { total: number; count: number }>();
    lastPayRun.items.forEach((item) => {
      const existing = map.get(item.department) || { total: 0, count: 0 };
      map.set(item.department, {
        total: existing.total + item.grossPay,
        count: existing.count + 1,
      });
    });

    const entries = Array.from(map.entries()).map(([dept, data]) => ({
      dept,
      total: data.total,
      count: data.count,
      pct: lastPayRun.totalGross > 0 ? (data.total / lastPayRun.totalGross) * 100 : 0,
    }));
    return entries.sort((a, b) => b.total - a.total);
  }, [lastPayRun]);

  const handleExportJournal = () => {
    if (!lastPayRun) return;
    const rows = lastPayRun.items.map((i) => ({
      'Pay Run ID': lastPayRun.id,
      'Pay Date': lastPayRun.paymentDate,
      'Employee ID': i.employeeId,
      'Employee Name': i.employeeName,
      'Department': i.department,
      'Pay Type': i.payType,
      'Regular Hours': i.regularHours,
      'Regular Pay': i.regularPay.toFixed(2),
      'Overtime Hours': i.overtimeHours,
      'Overtime Pay': i.overtimePay.toFixed(2),
      'Bonus': i.bonus.toFixed(2),
      'Gross Pay': i.grossPay.toFixed(2),
      'Pre-Tax 401k': i.preTax401k.toFixed(2),
      'Pre-Tax Health': i.preTaxHealth.toFixed(2),
      'Federal Tax': i.federalIncomeTax.toFixed(2),
      'Social Security (Employee)': i.socialSecurityTax.toFixed(2),
      'Medicare (Employee)': i.medicareTax.toFixed(2),
      'State Tax': i.stateIncomeTax.toFixed(2),
      'Net Pay': i.netPay.toFixed(2),
      'Employer SS Match': i.employerSocialSecurity.toFixed(2),
      'Employer Medicare Match': i.employerMedicare.toFixed(2),
      'Employer FUTA': i.employerFuta.toFixed(2),
      'Employer SUTA': i.employerSuta.toFixed(2),
      'Total Employer Cost': i.totalEmployerCost.toFixed(2),
    }));
    exportToCSV(`payroll_journal_${lastPayRun.id}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Clean Slate / New Booking Onboarding Banner */}
      {employees.length === 0 && (
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl p-6 shadow-sm border border-slate-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Clean Slate &bull; Ready for New Booking</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold">Welcome to Your New Payroll Book</h2>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
                All sample records have been cleared. Follow these quick steps to set up your workforce and process your first official pay run in South African Rand (R).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setActiveTab('employees')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Add First Employee</span>
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1.5"
              >
                <Building className="w-3.5 h-3.5" />
                <span>Configure Company</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Banner / Next Payday Notice */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-700 border border-emerald-100 shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">
                  Current Pay Cycle
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Cycle 18 &bull; Bi-Weekly
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Upcoming Pay Date: Friday, September 18, 2026
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Timesheets close Thursday at 5:00 PM. {pendingEntries.length} pending timecards require manager sign-off.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-dash-run-payroll"
              onClick={() => setActiveTab('payruns')}
              className="px-4 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <span>Run Cycle 18 Payroll</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Last Gross */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Last Pay Run Gross
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {lastPayRun ? formatCurrency(lastPayRun.totalGross, companySettings.currencySymbol) : formatCurrency(0, companySettings.currencySymbol)}
            </span>
            <span className="text-xs text-slate-500">
              Net: {lastPayRun ? formatCurrency(lastPayRun.totalNet, companySettings.currencySymbol) : formatCurrency(0, companySettings.currencySymbol)}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Disbursed to {lastPayRun?.employeeCount || 0} employees</span>
            <span className="text-emerald-600 font-medium">ACH Paid</span>
          </div>
        </div>

        {/* Pending Hours */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Timesheet Hours
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {pendingHoursTotal.toFixed(1)} hrs
            </span>
            <span className="text-xs text-amber-600 font-medium">
              {pendingEntries.length} cards pending
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Awaiting manager approval</span>
            <button
              onClick={() => setActiveTab('timesheets')}
              className="text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
            >
              Review all &rarr;
            </button>
          </div>
        </div>

        {/* Total Workforce */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Enrolled Employees
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {activeEmployees.length} Active
            </span>
            <span className="text-xs text-slate-500">100% compliant</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{salaryCount} Salaried &bull; {hourlyCount} Hourly</span>
            <button
              onClick={() => setActiveTab('employees')}
              className="text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
            >
              Directory &rarr;
            </button>
          </div>
        </div>

        {/* Employer Tax Liabilities */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Taxes & Withholdings (Last)
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {lastPayRun ? formatCurrency(lastPayRun.totalEmployeeTaxes + lastPayRun.totalEmployerTaxes, companySettings.currencySymbol) : formatCurrency(0, companySettings.currencySymbol)}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>FIT, FICA, State, FUTA</span>
            <button
              onClick={() => setActiveTab('reports')}
              className="text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
            >
              Tax report &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols wide on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pending Timesheet Approvals Card */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  Pending Timecards Requiring Approval
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {pendingEntries.length}
                </span>
              </div>
              <button
                id="btn-dash-view-all-timesheets"
                onClick={() => setActiveTab('timesheets')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Open Timecards View
              </button>
            </div>

            {pendingEntries.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-900">All timesheets are up to date!</p>
                <p className="text-xs text-slate-500 mt-0.5">No pending shift cards pending manager verification.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingEntries.slice(0, 5).map((entry) => {
                  const emp = employees.find((e) => e.id === entry.employeeId);
                  return (
                    <div
                      key={entry.id}
                      className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center ${
                            emp?.avatarColor || 'bg-slate-600'
                          }`}
                        >
                          {emp ? `${emp.firstName[0]}${emp.lastName[0]}` : 'U'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-900">
                            {emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}
                            <span className="ml-2 text-xs font-normal text-slate-500">
                              {emp?.role} &bull; {emp?.department}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>Date: {entry.date}</span>
                            <span>&bull;</span>
                            <span className="font-mono text-slate-700">
                              {entry.regularHours}h Reg
                              {entry.overtimeHours > 0 && ` + ${entry.overtimeHours}h OT`}
                            </span>
                            {entry.notes && (
                              <>
                                <span>&bull;</span>
                                <span className="italic truncate max-w-[200px]">"{entry.notes}"</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          id={`btn-approve-dash-${entry.id}`}
                          onClick={() => approveTimeEntry(entry.id)}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Pay Runs */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="font-semibold text-slate-900 text-sm">Processed Pay Runs</h3>
              </div>
              <button
                onClick={handleExportJournal}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Journal CSV</span>
              </button>
            </div>

            {payRuns.length === 0 ? (
              <div className="p-8 text-center">
                <FileCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">No pay runs processed yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  When you execute payroll cycles, direct deposit disbursement batches and tax ledgers will appear here.
                </p>
                <button
                  onClick={() => setActiveTab('payruns')}
                  className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-xs cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Start First Pay Run</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {payRuns.map((run) => (
                  <div key={run.id} className="p-5 hover:bg-slate-50 transition">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{run.periodName}</h4>
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800">
                            {run.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Period: {run.periodStart} &mdash; {run.periodEnd} &bull; Paid on {run.paymentDate}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xs text-slate-500">Gross Disbursement</div>
                          <div className="text-sm font-bold text-slate-900 font-mono">
                            {formatCurrency(run.totalGross, companySettings.currencySymbol)}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-slate-500">Total Net Pay</div>
                          <div className="text-sm font-bold text-emerald-600 font-mono">
                            {formatCurrency(run.totalNet, companySettings.currencySymbol)}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setActiveTab('payslips');
                          }}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium transition cursor-pointer"
                        >
                          View Slips ({run.employeeCount})
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Department Cost Distribution */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                <Building className="w-4 h-4 text-slate-500" />
                Department Payroll Share
              </h3>
              <span className="text-xs text-slate-500">Last Pay Run</span>
            </div>

            {departmentBreakdown.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No payroll distribution data yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                {departmentBreakdown.map((d) => (
                  <div key={d.dept} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-800">
                        {d.dept} <span className="text-slate-400 font-normal">({d.count} staff)</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {formatCurrency(d.total, companySettings.currencySymbol)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(5, d.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-base text-white">Direct Actions</h3>
            <p className="text-xs text-slate-300 mt-1 mb-4">
              Manage time records, add team members, or trigger compliance reports.
            </p>

            <div className="space-y-2">
              <button
                id="btn-dash-quick-log"
                onClick={() => setActiveTab('timesheets')}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Log Employee Shift / Hours</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                id="btn-dash-add-emp"
                onClick={() => setActiveTab('employees')}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>Enroll New Employee</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                id="btn-dash-tax-report"
                onClick={() => setActiveTab('reports')}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>View Tax Liabilities & Withholdings</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
