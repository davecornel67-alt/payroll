import React from 'react';
import { PayrollProvider, usePayroll } from './context/PayrollContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { TimesheetsView } from './components/TimesheetsView';
import { RunPayrollWizard } from './components/RunPayrollWizard';
import { PayslipsView } from './components/PayslipsView';
import { EmployeesView } from './components/EmployeesView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, notification, setNotification } = usePayroll();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'timesheets' && <TimesheetsView />}
        {activeTab === 'payruns' && <RunPayrollWizard />}
        {activeTab === 'payslips' && <PayslipsView />}
        {activeTab === 'employees' && <EmployeesView />}
        {activeTab === 'reports' && <ReportsView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Floating Toast Notification */}
      {notification && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold bg-white border-slate-200 text-slate-900 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {notification.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          {notification.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          {notification.type === 'info' && (
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          )}
          <span>{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 ml-1 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PayrollProvider>
      <AppContent />
    </PayrollProvider>
  );
}
