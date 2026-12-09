import React, { useState } from 'react';
import {
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  Trash2,
  Filter,
  Search,
  AlertTriangle,
  UserCheck,
  Calendar,
  X,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { Employee, TimeEntry } from '../types/payroll';
import { ConfirmModal } from './ConfirmModal';

export const TimesheetsView: React.FC = () => {
  const {
    employees,
    timeEntries,
    addTimeEntry,
    approveTimeEntry,
    rejectTimeEntry,
    deleteTimeEntry,
    batchApproveTimeEntries,
  } = usePayroll();

  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
  const [entryToDelete, setEntryToDelete] = useState<TimeEntry | null>(null);

  // Form state for logging hours
  const [formEmpId, setFormEmpId] = useState<string>(employees[0]?.id || '');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formClockIn, setFormClockIn] = useState<string>('09:00');
  const [formClockOut, setFormClockOut] = useState<string>('17:30');
  const [formRegularHours, setFormRegularHours] = useState<number>(8);
  const [formOvertimeHours, setFormOvertimeHours] = useState<number>(0);
  const [formDoubleOvertimeHours, setFormDoubleOvertimeHours] = useState<number>(0);
  const [formPtoHours, setFormPtoHours] = useState<number>(0);
  const [formNotes, setFormNotes] = useState<string>('');

  const departments = Array.from(new Set(employees.map((e) => e.department)));

  // Filter entries
  const filteredEntries = timeEntries.filter((entry) => {
    const emp = employees.find((e) => e.id === entry.employeeId);
    if (!emp) return false;

    if (selectedDept !== 'all' && emp.department !== selectedDept) return false;
    if (selectedStatus !== 'all' && entry.status !== selectedStatus) return false;
    if (selectedEmployeeId !== 'all' && entry.employeeId !== selectedEmployeeId) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q);
      const matchNotes = (entry.notes || '').toLowerCase().includes(q);
      const matchDate = entry.date.includes(q);
      if (!matchName && !matchNotes && !matchDate) return false;
    }

    return true;
  });

  // Calculate totals
  const totalRegular = filteredEntries.reduce((sum, e) => sum + e.regularHours, 0);
  const totalOvertime = filteredEntries.reduce((sum, e) => sum + (e.overtimeHours || 0), 0);
  const totalDoubleOvertime = filteredEntries.reduce((sum, e) => sum + (e.doubleOvertimeHours || 0), 0);
  const totalPto = filteredEntries.reduce((sum, e) => sum + e.ptoHours, 0);
  const totalHours = totalRegular + totalOvertime + totalDoubleOvertime + totalPto;
  const pendingCount = filteredEntries.filter((e) => e.status === 'pending').length;

  const handleSubmitTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEmpId) return;

    addTimeEntry({
      employeeId: formEmpId,
      date: formDate,
      clockIn: formClockIn,
      clockOut: formClockOut,
      regularHours: Number(formRegularHours),
      overtimeHours: Number(formOvertimeHours),
      doubleOvertimeHours: Number(formDoubleOvertimeHours),
      ptoHours: Number(formPtoHours),
      notes: formNotes.trim(),
      status: 'pending',
    });

    setIsLogModalOpen(false);
    setFormNotes('');
    setFormOvertimeHours(0);
    setFormDoubleOvertimeHours(0);
    setFormPtoHours(0);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Hours & Timesheet Management
          </h2>
          <p className="text-sm text-slate-500">
            Review logged shifts, track overtime thresholds, and verify timecards before payroll calculation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <button
              id="btn-batch-approve"
              onClick={() => batchApproveTimeEntries()}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Approve All Pending ({pendingCount})</span>
            </button>
          )}

          <button
            id="btn-open-log-hours"
            onClick={() => setIsLogModalOpen(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Employee Shift</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Total Filtered Hours</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">
            {totalHours.toFixed(1)} hrs
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Regular Base Hours</span>
          <div className="text-xl font-bold text-slate-800 font-mono mt-1">
            {totalRegular.toFixed(1)} hrs
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-amber-700 font-medium flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Overtime (1.5x)
          </span>
          <div className="text-xl font-bold text-amber-700 font-mono mt-1">
            {totalOvertime.toFixed(1)} hrs
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-200 bg-purple-50/20">
          <span className="text-xs text-purple-700 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-purple-600" />
            Double OT (2.0x Sun/Hol)
          </span>
          <div className="text-xl font-bold text-purple-700 font-mono mt-1">
            {totalDoubleOvertime.toFixed(1)} hrs
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">PTO & Leave</span>
          <div className="text-xl font-bold text-indigo-700 font-mono mt-1">
            {totalPto.toFixed(1)} hrs
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Employee filter */}
          <select
            id="filter-employee"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Employees</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName} ({emp.payType})
              </option>
            ))}
          </select>

          {/* Department filter */}
          <select
            id="filter-dept"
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

          {/* Status filter */}
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="search-timesheets"
            type="text"
            placeholder="Search notes or employee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Timesheets Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Shift Time</th>
                <th className="py-3 px-4 text-right">Regular</th>
                <th className="py-3 px-4 text-right">Overtime</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Activity / Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No timecard records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const emp = employees.find((e) => e.id === entry.employeeId);
                  const doubleOt = entry.doubleOvertimeHours || 0;
                  const totalShift = entry.regularHours + (entry.overtimeHours || 0) + doubleOt + entry.ptoHours;

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70 transition">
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
                            <div className="font-semibold text-slate-900">
                              {emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown'}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {emp?.role} &bull; {emp?.department}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {entry.date}
                      </td>

                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {entry.clockIn && entry.clockOut
                          ? `${entry.clockIn} - ${entry.clockOut}`
                          : 'Standard Schedule'}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-800">
                        {entry.regularHours.toFixed(1)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono">
                        <div className="flex flex-col items-end gap-1">
                          {entry.overtimeHours > 0 && (
                            <span className="inline-block px-1.5 py-0.5 rounded font-bold bg-amber-100 text-amber-800 text-[10px]">
                              +{entry.overtimeHours.toFixed(1)} (1.5x)
                            </span>
                          )}
                          {doubleOt > 0 && (
                            <span className="inline-block px-1.5 py-0.5 rounded font-bold bg-purple-100 text-purple-800 text-[10px]">
                              +{doubleOt.toFixed(1)} (2.0x)
                            </span>
                          )}
                          {!entry.overtimeHours && !doubleOt && (
                            <span className="text-slate-400">0.0</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {totalShift.toFixed(1)}h
                      </td>

                      <td className="py-3 px-4 max-w-xs truncate text-slate-600" title={entry.notes}>
                        {entry.notes || <span className="text-slate-300 italic">No notes logged</span>}
                      </td>

                      <td className="py-3 px-4">
                        {entry.status === 'approved' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                            <CheckCircle className="w-3 h-3" />
                            Approved
                          </span>
                        )}
                        {entry.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" />
                            Pending
                          </span>
                        )}
                        {entry.status === 'rejected' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800">
                            <XCircle className="w-3 h-3" />
                            Returned
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {entry.status === 'pending' && (
                            <>
                              <button
                                id={`btn-approve-${entry.id}`}
                                onClick={() => approveTimeEntry(entry.id)}
                                title="Approve Entry"
                                className="p-1 rounded hover:bg-emerald-50 text-emerald-600 transition cursor-pointer"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-reject-${entry.id}`}
                                onClick={() => rejectTimeEntry(entry.id)}
                                title="Reject Entry"
                                className="p-1 rounded hover:bg-amber-50 text-amber-600 transition cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}

                          <button
                            id={`btn-del-${entry.id}`}
                            onClick={() => setEntryToDelete(entry)}
                            title="Delete Entry"
                            className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Timesheet Modal */}
      <ConfirmModal
        isOpen={!!entryToDelete}
        title="Delete Timecard Record?"
        message={`Are you sure you want to delete this ${entryToDelete?.regularHours}h timecard logged for ${entryToDelete?.date}?`}
        confirmLabel="Delete Record"
        cancelLabel="Keep Record"
        variant="danger"
        onConfirm={() => {
          if (entryToDelete) {
            deleteTimeEntry(entryToDelete.id);
            setEntryToDelete(null);
          }
        }}
        onCancel={() => setEntryToDelete(null)}
      />

      {/* Log Hours Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Log Employee Timecard</h3>
              </div>
              <button
                onClick={() => setIsLogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTime} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Employee
                </label>
                <select
                  required
                  value={formEmpId}
                  onChange={(e) => setFormEmpId(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} &bull; {emp.role} ({emp.payType})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Regular Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    required
                    value={formRegularHours}
                    onChange={(e) => setFormRegularHours(Number(e.target.value))}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Clock In Time
                  </label>
                  <input
                    type="time"
                    value={formClockIn}
                    onChange={(e) => setFormClockIn(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Clock Out Time
                  </label>
                  <input
                    type="time"
                    value={formClockOut}
                    onChange={(e) => setFormClockOut(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-amber-700 mb-1">
                    Overtime 1.5x (Hrs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="12"
                    placeholder="0"
                    value={formOvertimeHours}
                    onChange={(e) => setFormOvertimeHours(Number(e.target.value))}
                    className="w-full text-xs border border-amber-300 rounded-lg p-2.5 bg-amber-50/50 text-amber-900 focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium font-mono"
                  />
                  <span className="text-[10px] text-amber-600 mt-0.5 block">Standard OT rate</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-700 mb-1">
                    Double OT 2.0x (Hrs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="12"
                    placeholder="0"
                    value={formDoubleOvertimeHours}
                    onChange={(e) => setFormDoubleOvertimeHours(Number(e.target.value))}
                    className="w-full text-xs border border-purple-300 rounded-lg p-2.5 bg-purple-50/50 text-purple-900 focus:ring-2 focus:ring-purple-500 focus:outline-none font-medium font-mono"
                  />
                  <span className="text-[10px] text-purple-600 mt-0.5 block">Sunday / Public Hol</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PTO / Sick (Hrs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="8"
                    placeholder="0"
                    value={formPtoHours}
                    onChange={(e) => setFormPtoHours(Number(e.target.value))}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Paid Time Off</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shift Notes / Project Activity
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Server maintenance, customer implementation sprint..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-submit-timecard"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition shadow-xs cursor-pointer"
                >
                  Log Timecard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
