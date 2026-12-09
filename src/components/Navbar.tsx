import React, { useState } from 'react';
import {
  LayoutDashboard,
  Clock,
  CircleDollarSign,
  FileText,
  Users,
  BarChart3,
  Settings,
  Building2,
  RotateCcw,
  Cloud,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  Database,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import { ConfirmModal } from './ConfirmModal';
import { DataInspectorModal } from './DataInspectorModal';

export const Navbar: React.FC = () => {
  const {
    companySettings,
    activeTab,
    setActiveTab,
    timeEntries,
    employees,
    clearAllDataForNewBooking,
    loadDemoSampleData,
    currentUser,
    authLoading,
    isCloudConnected,
    isSyncing,
    signInWithGoogleAuth,
    signOutAuth,
    pushAllToFirestore,
  } = usePayroll();

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isDataVaultOpen, setIsDataVaultOpen] = useState(false);

  const pendingHoursCount = timeEntries.filter((t) => t.status === 'pending').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'timesheets',
      label: 'Hours & Time',
      icon: Clock,
      badge: pendingHoursCount > 0 ? pendingHoursCount : undefined,
    },
    { id: 'payruns', label: 'Run Payroll', icon: CircleDollarSign },
    { id: 'payslips', label: 'Payslips', icon: FileText },
    { id: 'employees', label: 'Employees', icon: Users, badge: employees.length > 0 ? employees.length : undefined },
    { id: 'reports', label: 'Tax & Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Company Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm ring-1 ring-slate-800 shrink-0">
                <Building2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-slate-900 text-base leading-tight tracking-tight">
                    Payroll Management
                  </h1>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                    {companySettings.companyName}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-normal">
                  {companySettings.ein ? `EIN: ${companySettings.ein} • ` : ''}Currency ({companySettings.currencySymbol}) &bull; Direct Deposit ACH
                </p>
              </div>
            </div>

            {/* Quick Actions & Storage / Cloud Status */}
            <div className="flex items-center gap-2">
              {/* Storage & Data Vault Button */}
              <button
                id="btn-data-vault"
                onClick={() => setIsDataVaultOpen(true)}
                title="Inspect captured data storage, view raw JSON, or download backup"
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-indigo-600" />
                <span>Storage Vault ({employees.length} Staff)</span>
              </button>

              {/* Firebase Database Status & Sync */}
              <div className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-emerald-400'
                    }`}
                  />
                  <span className="font-medium text-slate-700">
                    {isCloudConnected ? 'Firebase Cloud' : 'Local Storage'}
                  </span>
                </div>

                {currentUser ? (
                  <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                    <button
                      onClick={() => pushAllToFirestore()}
                      disabled={isSyncing}
                      title="Sync records with Firebase Firestore"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 cursor-pointer font-medium disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-indigo-600' : ''}`} />
                      <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
                    </button>
                    <span className="text-slate-400">&bull;</span>
                    <span className="text-slate-600 max-w-[110px] truncate" title={currentUser.email || ''}>
                      {currentUser.displayName || currentUser.email?.split('@')[0]}
                    </span>
                    <button
                      onClick={() => signOutAuth()}
                      title="Disconnect Firebase"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => signInWithGoogleAuth()}
                    disabled={authLoading}
                    className="inline-flex items-center gap-1 ml-1 pl-2 border-l border-slate-200 text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>{authLoading ? 'Connecting...' : 'Link Cloud'}</span>
                  </button>
                )}
              </div>

              <button
                id="btn-run-payroll-quick"
                onClick={() => setActiveTab('payruns')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 transition shadow-xs cursor-pointer"
              >
                <CircleDollarSign className="w-4 h-4" />
                <span>Process Payroll</span>
              </button>

              <button
                id="btn-clear-booking"
                onClick={() => setIsClearModalOpen(true)}
                title="Clear all data to start a new booking"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span className="hidden sm:inline">Clear All / New Book</span>
              </button>

              <button
                id="btn-reset-demo"
                onClick={() => setIsDemoModalOpen(true)}
                title="Load Sample Demo Data"
                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden md:inline">Demo</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex space-x-1 -mb-px overflow-x-auto scrollbar-none border-t border-slate-100 py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-1 px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                        isActive ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Start Fresh Payroll Booking?"
        message="This will clear all current employee profiles, timesheets, pay runs, and generated payslips from active memory so you can enter your new booking information from scratch.

A safety backup copy is automatically retained in your Storage Vault if you need to restore it."
        confirmLabel="Clear All & Start New Booking"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={() => clearAllDataForNewBooking()}
        onCancel={() => setIsClearModalOpen(false)}
      />

      <ConfirmModal
        isOpen={isDemoModalOpen}
        title="Load Demonstration Dataset?"
        message="This will populate your payroll system with 8 realistic sample employees, timesheets, and historical pay runs for exploration."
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
    </>
  );
};
