import React, { useState } from 'react';
import {
  Building2,
  Save,
  RotateCcw,
  Shield,
  Clock,
  CheckCircle2,
  Coins,
  Database,
  Cloud,
  RefreshCw,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  Download,
  Upload,
  HardDrive,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { PayFrequency } from '../types/payroll';
import { formatCurrency } from '../utils/payrollCalculator';
import { ConfirmModal } from './ConfirmModal';
import { DataInspectorModal } from './DataInspectorModal';

export const SettingsView: React.FC = () => {
  const {
    companySettings,
    updateCompanySettings,
    clearAllDataForNewBooking,
    loadDemoSampleData,
    currentUser,
    authLoading,
    isCloudConnected,
    isSyncing,
    lastSyncTime,
    signInWithGoogleAuth,
    signOutAuth,
    pushAllToFirestore,
    employees,
    timeEntries,
    payRuns,
    payslips,
    exportFullBackup,
    hasVaultBackup,
    restoreFromVaultBackup,
  } = usePayroll();

  const [form, setForm] = useState({ ...companySettings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isDataVaultOpen, setIsDataVaultOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Company Payroll &amp; System Settings
          </h2>
          <p className="text-sm text-slate-500">
            Configure company registration, pay frequencies, tax percentages, and verify persistent data storage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDataVaultOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition cursor-pointer self-start sm:self-auto"
        >
          <Database className="w-4 h-4 text-indigo-600" />
          <span>Storage Vault &amp; JSON Inspector</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Where is my Data Saved Card */}
        <div className="bg-white rounded-xl border border-indigo-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-indigo-600" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Active Data Capture &amp; Storage Inventory
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time status of captured workforce and payroll records
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                isCloudConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-500'
                }`}
              />
              {isCloudConnected ? 'Cloud & Local Synced' : 'Local Storage Active'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="block text-slate-500 text-[11px] font-medium">Employees Captured</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{employees.length} Records</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="block text-slate-500 text-[11px] font-medium">Timesheets Logged</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{timeEntries.length} Shifts</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="block text-slate-500 text-[11px] font-medium">Pay Runs Executed</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{payRuns.length} Batches</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="block text-slate-500 text-[11px] font-medium">Payslips Stored</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{payslips.length} Slips</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              {currentUser ? (
                <div className="flex items-center gap-2 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-slate-600">
                    Connected to Firebase as <strong className="text-slate-900">{currentUser.displayName || currentUser.email}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => signOutAuth()}
                    className="ml-2 text-xs text-rose-600 hover:text-rose-700 font-medium underline cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogleAuth()}
                  disabled={authLoading}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{authLoading ? 'Connecting...' : 'Sign in with Google to Link Cloud'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => exportFullBackup()}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>Export Backup (.json)</span>
              </button>

              <button
                type="button"
                onClick={() => pushAllToFirestore()}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
                <span>{isSyncing ? 'Syncing Records...' : 'Sync to Firebase'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Company Profile Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              Employer Identification &amp; Legal Registration
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Display Name
              </label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Legal Entity Name
              </label>
              <input
                type="text"
                required
                value={form.legalEntityName}
                onChange={(e) => setForm({ ...form, legalEntityName: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employer Identification No. (EIN / Tax ID)
              </label>
              <input
                type="text"
                value={form.ein}
                onChange={(e) => setForm({ ...form, ein: e.target.value })}
                placeholder="e.g. 84-2910482 or SARS Tax Ref"
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payroll Contact Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="payroll@yourcompany.com"
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Corporate Headquarters Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Business Way"
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State / Province</label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                  placeholder="State/Prov"
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Postal / Zip Code</label>
                <input
                  type="text"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                  placeholder="Postal Code"
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Currency & Monetary Formatting */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Coins className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              Currency &amp; Monetary Display
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Standard Currency Preset
              </label>
              <select
                value={
                  form.currencySymbol === 'R'
                    ? 'ZAR'
                    : form.currencySymbol === '$'
                    ? 'USD'
                    : form.currencySymbol === '€'
                    ? 'EUR'
                    : form.currencySymbol === '£'
                    ? 'GBP'
                    : 'custom'
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'ZAR') setForm({ ...form, currencySymbol: 'R' });
                  else if (val === 'USD') setForm({ ...form, currencySymbol: '$' });
                  else if (val === 'EUR') setForm({ ...form, currencySymbol: '€' });
                  else if (val === 'GBP') setForm({ ...form, currencySymbol: '£' });
                }}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
              >
                <option value="ZAR">South African Rand (R / ZAR) - Active Default</option>
                <option value="USD">US Dollar ($ / USD)</option>
                <option value="EUR">Euro (€ / EUR)</option>
                <option value="GBP">British Pound (£ / GBP)</option>
                <option value="custom">Custom Symbol</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Active Currency Symbol / Prefix
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={form.currencySymbol}
                  onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                  className="w-24 text-xs border border-slate-300 rounded-lg p-2.5 font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 text-center"
                />
                <span className="text-xs text-slate-500">
                  Preview: <span className="font-mono font-bold text-slate-900">{formatCurrency(48500, form.currencySymbol)}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payroll Schedule & Overtime Policy */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Clock className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              Pay Frequency &amp; Overtime Rules
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Standard Pay Frequency
              </label>
              <select
                value={form.payFrequency}
                onChange={(e) => setForm({ ...form, payFrequency: e.target.value as PayFrequency })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
              >
                <option value="weekly">Weekly (52 periods/yr)</option>
                <option value="biweekly">Bi-Weekly (26 periods/yr)</option>
                <option value="semimonthly">Semi-Monthly (24 periods/yr)</option>
                <option value="monthly">Monthly (12 periods/yr)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Weekly Overtime Threshold
              </label>
              <div className="flex items-center">
                <input
                  type="number"
                  step="1"
                  min="20"
                  max="60"
                  value={form.overtimeThresholdWeekly}
                  onChange={(e) =>
                    setForm({ ...form, overtimeThresholdWeekly: parseInt(e.target.value) || 40 })
                  }
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <span className="ml-2 text-xs text-slate-500 font-medium">hrs/wk</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default Overtime Rate
              </label>
              <div className="flex items-center">
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="2.5"
                  value={form.defaultOvertimeMultiplier}
                  onChange={(e) =>
                    setForm({ ...form, defaultOvertimeMultiplier: parseFloat(e.target.value) || 1.5 })
                  }
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <span className="ml-2 text-xs text-slate-500 font-medium">x regular</span>
              </div>
            </div>
          </div>
        </div>

        {/* Data Management & Danger Zone */}
        <div className="bg-white rounded-xl border border-rose-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-rose-100">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Payroll Book Reset &amp; New Booking
              </h3>
              <p className="text-xs text-slate-500">
                Wipe active memory or sample data to initialize a brand-new payroll book
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-rose-50/50 border border-rose-100">
            <div>
              <h4 className="text-xs font-bold text-rose-900">Clear All Info for New Booking</h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Clears all current employees, timesheets, pay runs, and payslips to give you a clean slate for new entries.
              </p>
            </div>
            <button
              type="button"
              id="btn-settings-clear-all"
              onClick={() => setIsClearModalOpen(true)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All &amp; Start New Booking</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <h4 className="text-xs font-semibold text-slate-800">Sample Demo Dataset</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Populates 8 sample employees, timesheets, and historical pay runs for exploration.
              </p>
            </div>
            <button
              type="button"
              id="btn-settings-load-demo"
              onClick={() => setIsDemoModalOpen(true)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Load Sample Demo Data</span>
            </button>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end pt-4">
          <div className="flex items-center gap-3">
            {savedSuccess && (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Configuration saved!
              </span>
            )}
            <button
              type="submit"
              id="btn-save-settings"
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </div>
      </form>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear All & Start New Booking?"
        message="This will wipe all employees, timesheets, pay runs, and payslips from your active workspace.

A safety backup will be stored in your browser's Storage Vault in case you ever need to restore it."
        confirmLabel="Clear All & Start New Booking"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={() => clearAllDataForNewBooking(form.companyName)}
        onCancel={() => setIsClearModalOpen(false)}
      />

      <ConfirmModal
        isOpen={isDemoModalOpen}
        title="Load Demonstration Dataset?"
        message="This will load sample employees and historical pay runs for testing."
        confirmLabel="Load Demo Data"
        cancelLabel="Keep Current Data"
        variant="info"
        onConfirm={() => loadDemoSampleData()}
        onCancel={() => setIsDemoModalOpen(false)}
      />

      {/* Data Storage & Vault Inspector */}
      <DataInspectorModal
        isOpen={isDataVaultOpen}
        onClose={() => setIsDataVaultOpen(false)}
      />
    </div>
  );
};
