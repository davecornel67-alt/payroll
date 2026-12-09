import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  CompanySettings,
  CustomDeduction,
  DeductionItem,
  Employee,
  PayFrequency,
  PayRun,
  PayRunItemCalculation,
  Payslip,
  TimeEntry,
} from '../types/payroll';
import {
  cleanSlateCompanySettings,
  generateSeedPayHistory,
  initialCompanySettings,
  initialEmployees,
  initialTimeEntries,
} from '../data/initialData';
import { calculatePaycheck } from '../utils/payrollCalculator';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  onAuthStateChanged,
} from '../lib/firebase';
import {
  subscribeToSettings,
  saveSettingsToFirestore,
  subscribeToEmployees,
  saveEmployeeToFirestore,
  deleteEmployeeFromFirestore,
  subscribeToTimeEntries,
  saveTimeEntryToFirestore,
  deleteTimeEntryFromFirestore,
  subscribeToPayRuns,
  savePayRunToFirestore,
  subscribeToPayslips,
  savePayslipToFirestore,
  syncAllToFirestore,
  clearAllFirestoreData,
  checkHasCloudData,
} from '../services/firebasePayrollService';

export interface CustomPayRunInput {
  regularHours?: number;
  overtimeHours?: number; // 1.5x
  doubleOvertimeHours?: number; // 2.0x
  ptoHours?: number;
  bonus?: number;
  commission?: number;
  customPreTaxDeductions?: number;
  customPostTaxDeductions?: number;
  customDeductionsList?: DeductionItem[];
}

interface FullBackupPayload {
  meta?: {
    exportedAt?: string;
    appName?: string;
    version?: string;
  };
  companySettings?: CompanySettings;
  employees?: Employee[];
  timeEntries?: TimeEntry[];
  payRuns?: PayRun[];
  payslips?: Payslip[];
}

interface PayrollContextType {
  employees: Employee[];
  timeEntries: TimeEntry[];
  payRuns: PayRun[];
  payslips: Payslip[];
  companySettings: CompanySettings;
  activeTab: string;
  selectedPayslip: Payslip | null;
  notification: { message: string; type: 'success' | 'info' | 'error' } | null;
  // Firebase Auth & Cloud Sync
  currentUser: User | null;
  authLoading: boolean;
  isCloudConnected: boolean;
  isSyncing: boolean;
  lastSyncTime: string | null;
  hasVaultBackup: boolean;
  signInWithGoogleAuth: () => Promise<void>;
  signOutAuth: () => Promise<void>;
  pushAllToFirestore: () => Promise<void>;
  setActiveTab: (tab: string) => void;
  setSelectedPayslip: (payslip: Payslip | null) => void;
  setNotification: (notif: { message: string; type: 'success' | 'info' | 'error' } | null) => void;
  // Employees
  addEmployee: (emp: Omit<Employee, 'id'>) => Employee;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  // Time tracking
  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => TimeEntry;
  updateTimeEntry: (id: string, updates: Partial<TimeEntry>) => void;
  deleteTimeEntry: (id: string) => void;
  approveTimeEntry: (id: string, approverName?: string) => void;
  rejectTimeEntry: (id: string) => void;
  batchApproveTimeEntries: (entryIds?: string[]) => void;
  getEmployeeHoursForPeriod: (
    employeeId: string,
    startDate: string,
    endDate: string
  ) => { regular: number; overtime: number; doubleOvertime: number; pto: number; total: number };
  // Payroll Execution
  processPayRun: (params: {
    periodName: string;
    periodStart: string;
    periodEnd: string;
    paymentDate: string;
    payFrequency: PayFrequency;
    notes?: string;
    customInputs?: Record<string, CustomPayRunInput>;
  }) => PayRun;
  // Settings & Book Management
  updateCompanySettings: (updates: Partial<CompanySettings>) => void;
  clearAllDataForNewBooking: (customCompanyName?: string) => Promise<void>;
  loadDemoSampleData: () => Promise<void>;
  resetToDemoData: () => void;
  // Backup Vault & Inspection
  exportFullBackup: () => void;
  importFullBackup: (payload: FullBackupPayload) => boolean;
  restoreFromVaultBackup: () => boolean;
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'apex_payroll_v2_';
const VAULT_STORAGE_KEY = 'apex_payroll_vault_backup_v2';

export const PayrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load saved settings or default to clean slate
  const [companySettings, setCompanySettings] = useState<CompanySettings>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}settings`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.currencySymbol || parsed.currencySymbol === '$') {
          parsed.currencySymbol = 'R';
        }
        return parsed;
      }
    } catch (e) {
      console.error('Error loading settings from localStorage:', e);
    }
    return cleanSlateCompanySettings;
  });

  // Load saved employees
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}employees`);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error loading employees from localStorage:', e);
    }
    return [];
  });

  // Load saved time entries
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}timeEntries`);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error loading timeEntries from localStorage:', e);
    }
    return [];
  });

  // Load saved pay history
  const [payHistory, setPayHistory] = useState<{ payRuns: PayRun[]; payslips: Payslip[] }>(() => {
    try {
      const savedRuns = localStorage.getItem(`${STORAGE_KEY_PREFIX}payRuns`);
      const savedSlips = localStorage.getItem(`${STORAGE_KEY_PREFIX}payslips`);
      if (savedRuns !== null && savedSlips !== null) {
        return {
          payRuns: JSON.parse(savedRuns) || [],
          payslips: JSON.parse(savedSlips) || [],
        };
      }
    } catch (e) {
      console.error('Error loading payHistory from localStorage:', e);
    }
    return { payRuns: [], payslips: [] };
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Firebase state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [hasVaultBackup, setHasVaultBackup] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem(VAULT_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  // Ref to prevent initial empty listeners from wiping local non-empty state
  const isInitialCloudSyncRef = useRef<boolean>(true);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user) {
        setIsCloudConnected(true);
      } else {
        setIsCloudConnected(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Real-time Firestore synchronization when user is authenticated
  useEffect(() => {
    if (!currentUser) return;

    let isMounted = true;

    // Check if cloud is empty while local has captured data.
    // If so, automatically push local state to Firestore so cloud doesn't wipe local.
    const initializeCloudSync = async () => {
      try {
        const hasCloud = await checkHasCloudData();
        const hasLocal = employees.length > 0 || timeEntries.length > 0 || payHistory.payRuns.length > 0;

        if (!hasCloud && hasLocal) {
          console.log('Pushing local data to initialize empty cloud database...');
          await syncAllToFirestore({
            settings: companySettings,
            employees,
            timeEntries,
            payRuns: payHistory.payRuns,
            payslips: payHistory.payslips,
          });
          if (isMounted) {
            setLastSyncTime(new Date().toLocaleTimeString());
            setNotification({
              message: 'Local captured records synced to your connected Firebase cloud database!',
              type: 'success',
            });
          }
        }
      } catch (err) {
        console.error('Cloud check error:', err);
      }
    };

    initializeCloudSync();

    // Attach real-time Firestore listeners
    const unsubSettings = subscribeToSettings(
      (cloudSettings) => {
        if (cloudSettings) {
          setCompanySettings(cloudSettings);
        }
      },
      (err) => console.warn('Settings listener issue:', err)
    );

    const unsubEmployees = subscribeToEmployees(
      (cloudEmps) => {
        if (Array.isArray(cloudEmps)) {
          // If cloud has records or if this isn't the very first empty snapshot overriding local
          if (cloudEmps.length > 0 || !isInitialCloudSyncRef.current) {
            setEmployees(cloudEmps);
          }
          isInitialCloudSyncRef.current = false;
        }
      },
      (err) => console.warn('Employees listener issue:', err)
    );

    const unsubTimeEntries = subscribeToTimeEntries(
      (cloudEntries) => {
        if (Array.isArray(cloudEntries)) {
          if (cloudEntries.length > 0 || !isInitialCloudSyncRef.current) {
            setTimeEntries(cloudEntries);
          }
        }
      },
      (err) => console.warn('Time entries listener issue:', err)
    );

    const unsubPayRuns = subscribeToPayRuns(
      (cloudRuns) => {
        if (Array.isArray(cloudRuns)) {
          if (cloudRuns.length > 0 || !isInitialCloudSyncRef.current) {
            setPayHistory((prev) => ({
              ...prev,
              payRuns: cloudRuns,
            }));
          }
        }
      },
      (err) => console.warn('Pay runs listener issue:', err)
    );

    const unsubPayslips = subscribeToPayslips(
      (cloudSlips) => {
        if (Array.isArray(cloudSlips)) {
          if (cloudSlips.length > 0 || !isInitialCloudSyncRef.current) {
            setPayHistory((prev) => ({
              ...prev,
              payslips: cloudSlips,
            }));
          }
        }
      },
      (err) => console.warn('Payslips listener issue:', err)
    );

    return () => {
      isMounted = false;
      unsubSettings();
      unsubEmployees();
      unsubTimeEntries();
      unsubPayRuns();
      unsubPayslips();
    };
  }, [currentUser]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}settings`, JSON.stringify(companySettings));
    } catch (e) {
      console.error('Error saving settings to localStorage:', e);
    }
  }, [companySettings]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}employees`, JSON.stringify(employees));
      // Keep safety vault backup updated whenever records exist
      if (employees.length > 0) {
        const vaultSnapshot = {
          savedAt: new Date().toISOString(),
          companySettings,
          employees,
          timeEntries,
          payRuns: payHistory.payRuns,
          payslips: payHistory.payslips,
        };
        localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultSnapshot));
        setHasVaultBackup(true);
      }
    } catch (e) {
      console.error('Error saving employees to localStorage:', e);
    }
  }, [employees]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}timeEntries`, JSON.stringify(timeEntries));
    } catch (e) {
      console.error('Error saving timeEntries to localStorage:', e);
    }
  }, [timeEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}payRuns`, JSON.stringify(payHistory.payRuns));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}payslips`, JSON.stringify(payHistory.payslips));
    } catch (e) {
      console.error('Error saving payHistory to localStorage:', e);
    }
  }, [payHistory]);

  const signInWithGoogleAuth = async (): Promise<void> => {
    try {
      setAuthLoading(true);
      const user = await signInWithGoogle();
      if (user) {
        setNotification({
          message: `Connected to Firebase database as ${user.displayName || user.email}!`,
          type: 'success',
        });
      }
    } catch (err: unknown) {
      console.error('Google sign-in error:', err);
      setNotification({
        message: 'Google Sign-in was cancelled or encountered an error.',
        type: 'error',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutAuth = async (): Promise<void> => {
    try {
      await signOutUser();
      setNotification({
        message: 'Signed out from Firebase.',
        type: 'info',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const pushAllToFirestore = async (): Promise<void> => {
    if (!currentUser) {
      setNotification({
        message: 'Please sign in with Google to link to Firebase database.',
        type: 'info',
      });
      return;
    }
    setIsSyncing(true);
    try {
      await syncAllToFirestore({
        settings: companySettings,
        employees,
        timeEntries,
        payRuns: payHistory.payRuns,
        payslips: payHistory.payslips,
      });
      setLastSyncTime(new Date().toLocaleTimeString());
      setNotification({
        message: `Successfully synced ${employees.length} employees, ${timeEntries.length} time entries, and ${payHistory.payRuns.length} pay runs to Firebase Firestore!`,
        type: 'success',
      });
    } catch (err) {
      console.error(err);
      setNotification({
        message: 'Firebase sync error. Please verify network or authentication.',
        type: 'error',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Clear all data to start fresh booking
  const clearAllDataForNewBooking = async (customCompanyName?: string): Promise<void> => {
    setIsSyncing(true);
    const cleanSettings: CompanySettings = {
      ...cleanSlateCompanySettings,
      companyName: customCompanyName || companySettings.companyName || 'Payroll Management',
      currencySymbol: 'R',
    };

    // 1. Update local state
    setCompanySettings(cleanSettings);
    setEmployees([]);
    setTimeEntries([]);
    setPayHistory({ payRuns: [], payslips: [] });
    setSelectedPayslip(null);

    // 2. Persist in localStorage
    localStorage.setItem(`${STORAGE_KEY_PREFIX}settings`, JSON.stringify(cleanSettings));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}employees`, JSON.stringify([]));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}timeEntries`, JSON.stringify([]));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}payRuns`, JSON.stringify([]));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}payslips`, JSON.stringify([]));
    localStorage.removeItem(VAULT_STORAGE_KEY);
    localStorage.removeItem('apex_payroll_vault_backup');
    setHasVaultBackup(false);

    // 3. Clear cloud database if authenticated
    if (currentUser) {
      try {
        await clearAllFirestoreData(cleanSettings);
      } catch (err) {
        console.error('Failed to clear firestore data:', err);
      }
    }

    setIsSyncing(false);
    setLastSyncTime(new Date().toLocaleTimeString());
    setNotification({
      message: 'Clean slate active! All previous records cleared. Ready for new booking.',
      type: 'success',
    });
  };

  // Load sample demo data
  const loadDemoSampleData = async (): Promise<void> => {
    const seedHistory = generateSeedPayHistory();
    setCompanySettings(initialCompanySettings);
    setEmployees(initialEmployees);
    setTimeEntries(initialTimeEntries);
    setPayHistory(seedHistory);
    setSelectedPayslip(null);

    localStorage.setItem(`${STORAGE_KEY_PREFIX}settings`, JSON.stringify(initialCompanySettings));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}employees`, JSON.stringify(initialEmployees));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}timeEntries`, JSON.stringify(initialTimeEntries));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}payRuns`, JSON.stringify(seedHistory.payRuns));
    localStorage.setItem(`${STORAGE_KEY_PREFIX}payslips`, JSON.stringify(seedHistory.payslips));

    if (currentUser) {
      try {
        setIsSyncing(true);
        await syncAllToFirestore({
          settings: initialCompanySettings,
          employees: initialEmployees,
          timeEntries: initialTimeEntries,
          payRuns: seedHistory.payRuns,
          payslips: seedHistory.payslips,
        });
        setIsSyncing(false);
        setLastSyncTime(new Date().toLocaleTimeString());
      } catch (err) {
        console.error('Failed to seed demo data to firestore:', err);
        setIsSyncing(false);
      }
    }

    setNotification({
      message: 'Sample demo payroll data loaded successfully.',
      type: 'info',
    });
  };

  const resetToDemoData = (): void => {
    loadDemoSampleData();
  };

  // Employee Management
  const addEmployee = (empData: Omit<Employee, 'id'>): Employee => {
    const newId = `emp-${Date.now().toString().slice(-5)}`;
    const newEmp: Employee = {
      ...empData,
      id: newId,
    };
    setEmployees((prev) => [newEmp, ...prev]);

    if (currentUser) {
      saveEmployeeToFirestore(newEmp).catch((err) => {
        console.error('Failed to save employee to Firestore:', err);
      });
    }

    setNotification({
      message: `Employee ${newEmp.firstName} ${newEmp.lastName} saved successfully!`,
      type: 'success',
    });
    return newEmp;
  };

  const updateEmployee = (id: string, updates: Partial<Employee>): void => {
    let updatedTarget: Employee | null = null;
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === id) {
          updatedTarget = { ...emp, ...updates };
          return updatedTarget;
        }
        return emp;
      })
    );

    if (currentUser && updatedTarget) {
      saveEmployeeToFirestore(updatedTarget).catch((err) => {
        console.error('Failed to update employee in Firestore:', err);
      });
    }

    setNotification({
      message: 'Employee records updated successfully.',
      type: 'success',
    });
  };

  const deleteEmployee = (id: string): void => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    if (currentUser) {
      deleteEmployeeFromFirestore(id).catch((err) => {
        console.error('Failed to delete employee from Firestore:', err);
      });
    }
    setNotification({
      message: 'Employee removed from active roster.',
      type: 'info',
    });
  };

  // Time tracking
  const addTimeEntry = (entryData: Omit<TimeEntry, 'id'>): TimeEntry => {
    const newId = `te-${Date.now().toString().slice(-6)}`;
    const newEntry: TimeEntry = {
      ...entryData,
      id: newId,
    };
    setTimeEntries((prev) => [newEntry, ...prev]);

    if (currentUser) {
      saveTimeEntryToFirestore(newEntry).catch((err) => {
        console.error('Failed to save time entry to Firestore:', err);
      });
    }

    setNotification({
      message: 'Timecard entry saved successfully!',
      type: 'success',
    });
    return newEntry;
  };

  const updateTimeEntry = (id: string, updates: Partial<TimeEntry>): void => {
    let updatedTarget: TimeEntry | null = null;
    setTimeEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          updatedTarget = { ...entry, ...updates };
          return updatedTarget;
        }
        return entry;
      })
    );

    if (currentUser && updatedTarget) {
      saveTimeEntryToFirestore(updatedTarget).catch((err) => {
        console.error('Failed to update time entry in Firestore:', err);
      });
    }

    setNotification({
      message: 'Timesheet updated.',
      type: 'success',
    });
  };

  const deleteTimeEntry = (id: string): void => {
    setTimeEntries((prev) => prev.filter((e) => e.id !== id));
    if (currentUser) {
      deleteTimeEntryFromFirestore(id).catch((err) => {
        console.error('Failed to delete time entry from Firestore:', err);
      });
    }
    setNotification({
      message: 'Timesheet record removed.',
      type: 'info',
    });
  };

  const approveTimeEntry = (id: string, approverName: string = 'Payroll Manager'): void => {
    let approvedTarget: TimeEntry | null = null;
    setTimeEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          approvedTarget = {
            ...entry,
            status: 'approved',
            approvedBy: approverName,
            approvedAt: new Date().toISOString(),
          };
          return approvedTarget;
        }
        return entry;
      })
    );

    if (currentUser && approvedTarget) {
      saveTimeEntryToFirestore(approvedTarget).catch((err) => {
        console.error('Failed to approve time entry in Firestore:', err);
      });
    }

    setNotification({
      message: 'Hours approved and added to payable queue.',
      type: 'success',
    });
  };

  const rejectTimeEntry = (id: string): void => {
    let rejectedTarget: TimeEntry | null = null;
    setTimeEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          rejectedTarget = { ...entry, status: 'rejected' };
          return rejectedTarget;
        }
        return entry;
      })
    );

    if (currentUser && rejectedTarget) {
      saveTimeEntryToFirestore(rejectedTarget).catch((err) => {
        console.error('Failed to reject time entry in Firestore:', err);
      });
    }

    setNotification({
      message: 'Timesheet entry marked as rejected.',
      type: 'info',
    });
  };

  const batchApproveTimeEntries = (entryIds?: string[]): void => {
    const toSave: TimeEntry[] = [];
    setTimeEntries((prev) =>
      prev.map((entry) => {
        if (!entryIds || entryIds.includes(entry.id)) {
          if (entry.status === 'pending') {
            const approved: TimeEntry = {
              ...entry,
              status: 'approved',
              approvedBy: 'Payroll Administrator',
              approvedAt: new Date().toISOString(),
            };
            toSave.push(approved);
            return approved;
          }
        }
        return entry;
      })
    );

    if (currentUser && toSave.length > 0) {
      toSave.forEach((e) => saveTimeEntryToFirestore(e).catch(console.error));
    }

    setNotification({
      message: 'All pending timesheets approved.',
      type: 'success',
    });
  };

  const getEmployeeHoursForPeriod = (
    employeeId: string,
    startDate: string,
    endDate: string
  ) => {
    const entries = timeEntries.filter(
      (e) =>
        e.employeeId === employeeId &&
        e.date >= startDate &&
        e.date <= endDate &&
        e.status === 'approved'
    );

    const regular = entries.reduce((acc, curr) => acc + (curr.regularHours || 0), 0);
    const overtime = entries.reduce((acc, curr) => acc + (curr.overtimeHours || 0), 0);
    const doubleOvertime = entries.reduce((acc, curr) => acc + (curr.doubleOvertimeHours || 0), 0);
    const pto = entries.reduce((acc, curr) => acc + (curr.ptoHours || 0), 0);

    return {
      regular,
      overtime,
      doubleOvertime,
      pto,
      total: regular + overtime + doubleOvertime + pto,
    };
  };

  // Run Payroll & Issue Payslips
  const processPayRun = ({
    periodName,
    periodStart,
    periodEnd,
    paymentDate,
    payFrequency,
    notes,
    customInputs = {},
  }: {
    periodName: string;
    periodStart: string;
    periodEnd: string;
    paymentDate: string;
    payFrequency: PayFrequency;
    notes?: string;
    customInputs?: Record<string, CustomPayRunInput>;
  }): PayRun => {
    const activeEmps = employees.filter((e) => e.status !== 'terminated');
    const runId = `pr-${Date.now().toString().slice(-6)}`;

    const items: PayRunItemCalculation[] = activeEmps.map((emp) => {
      const timesheetHours = getEmployeeHoursForPeriod(emp.id, periodStart, periodEnd);
      const custom = customInputs[emp.id] || {};

      const regularHours = custom.regularHours !== undefined ? custom.regularHours : (
        emp.payType === 'hourly'
          ? (timesheetHours.regular > 0 ? timesheetHours.regular : 80)
          : 80
      );

      const overtimeHours = custom.overtimeHours !== undefined ? custom.overtimeHours : timesheetHours.overtime;
      const doubleOvertimeHours = custom.doubleOvertimeHours !== undefined ? custom.doubleOvertimeHours : timesheetHours.doubleOvertime;
      const ptoHours = custom.ptoHours !== undefined ? custom.ptoHours : timesheetHours.pto;
      const bonus = custom.bonus || 0;
      const commission = custom.commission || 0;
      const customPreTaxDeductions = custom.customPreTaxDeductions || 0;
      const customPostTaxDeductions = custom.customPostTaxDeductions || 0;
      const customDeductionsList = custom.customDeductionsList;

      return calculatePaycheck({
        employee: emp,
        regularHours,
        overtimeHours,
        doubleOvertimeHours,
        ptoHours,
        bonus,
        commission,
        customPreTaxDeductions,
        customPostTaxDeductions,
        customDeductionsList,
        settings: companySettings,
      });
    });

    const totalGross = items.reduce((acc, i) => acc + i.grossPay, 0);
    const totalNet = items.reduce((acc, i) => acc + i.netPay, 0);
    const totalEmployeeTaxes = items.reduce((acc, i) => acc + i.totalEmployeeTaxes, 0);
    const totalEmployerTaxes = items.reduce((acc, i) => acc + i.totalEmployerTaxes, 0);
    const totalDeductions = items.reduce((acc, i) => acc + i.totalPreTaxDeductions + i.postTaxDeductions, 0);
    const totalPayrollCost = items.reduce((acc, i) => acc + i.totalEmployerCost, 0);

    const newPayRun: PayRun = {
      id: runId,
      periodName,
      periodStart,
      periodEnd,
      paymentDate,
      payFrequency,
      status: 'completed',
      totalGross,
      totalNet,
      totalEmployeeTaxes,
      totalEmployerTaxes,
      totalDeductions,
      totalPayrollCost,
      employeeCount: items.length,
      items,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      notes: notes || `Direct Deposit batch submitted for ${items.length} employees.`,
    };

    // Generate individual payslips
    const newPayslips: Payslip[] = items.map((item) => {
      const emp = employees.find((e) => e.id === item.employeeId)!;
      const existingSlips = payHistory.payslips.filter((p) => p.employeeId === emp.id);
      const prevGross = existingSlips.reduce((sum, s) => sum + s.calculation.grossPay, 0);
      const prevNet = existingSlips.reduce((sum, s) => sum + s.calculation.netPay, 0);
      const prevTaxes = existingSlips.reduce((sum, s) => sum + s.calculation.totalEmployeeTaxes, 0);
      const prevDeductions = existingSlips.reduce((sum, s) => sum + s.calculation.totalPreTaxDeductions + s.calculation.postTaxDeductions, 0);

      return {
        id: `ps-${runId}-${emp.id}`,
        payRunId: runId,
        employeeId: emp.id,
        employeeName: `${emp.firstName} ${emp.lastName}`,
        employeeRole: emp.role,
        employeeDepartment: emp.department,
        employeeEmail: emp.email,
        employeeAddress: `${companySettings.city || 'Johannesburg'}, ${companySettings.state || 'Gauteng'}`,
        ssnLast4: emp.ssnLast4,
        bankAccountLast4: emp.bankAccount.accountNumberLast4,
        paymentMethod: emp.bankAccount.paymentMethod === 'direct_deposit' ? `${emp.bankAccount.bankName} (Direct Deposit)` : 'EFT / Bank Transfer',
        periodStart,
        periodEnd,
        paymentDate,
        payFrequency,
        calculation: item,
        ytd: {
          grossPay: prevGross + item.grossPay,
          netPay: prevNet + item.netPay,
          taxes: prevTaxes + item.totalEmployeeTaxes,
          deductions: prevDeductions + item.totalPreTaxDeductions + item.postTaxDeductions,
        },
        status: 'paid',
      };
    });

    setPayHistory((prev) => ({
      payRuns: [newPayRun, ...prev.payRuns],
      payslips: [...newPayslips, ...prev.payslips],
    }));

    if (currentUser) {
      savePayRunToFirestore(newPayRun).catch(console.error);
      newPayslips.forEach((p) => savePayslipToFirestore(p).catch(console.error));
    }

    setNotification({
      message: `Pay Run authorized! ${newPayslips.length} electronic payslips generated and saved.`,
      type: 'success',
    });

    return newPayRun;
  };

  const updateCompanySettings = (updates: Partial<CompanySettings>): void => {
    const updated = { ...companySettings, ...updates };
    setCompanySettings(updated);
    if (currentUser) {
      saveSettingsToFirestore(updated).catch(console.error);
    }
    setNotification({
      message: 'Company payroll settings updated and saved.',
      type: 'success',
    });
  };

  // Full Database Backup Export to JSON File
  const exportFullBackup = (): void => {
    const payload: FullBackupPayload = {
      meta: {
        exportedAt: new Date().toISOString(),
        appName: 'Payroll Management',
        version: '1.0',
      },
      companySettings,
      employees,
      timeEntries,
      payRuns: payHistory.payRuns,
      payslips: payHistory.payslips,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setNotification({
      message: 'Payroll database backup file downloaded successfully!',
      type: 'success',
    });
  };

  // Full Database Backup Import
  const importFullBackup = (payload: FullBackupPayload): boolean => {
    try {
      if (payload.companySettings) {
        setCompanySettings(payload.companySettings);
      }
      if (Array.isArray(payload.employees)) {
        setEmployees(payload.employees);
      }
      if (Array.isArray(payload.timeEntries)) {
        setTimeEntries(payload.timeEntries);
      }
      if (Array.isArray(payload.payRuns) && Array.isArray(payload.payslips)) {
        setPayHistory({
          payRuns: payload.payRuns,
          payslips: payload.payslips,
        });
      }

      // If user is authenticated, sync up to Firestore
      if (currentUser) {
        syncAllToFirestore({
          settings: payload.companySettings || companySettings,
          employees: payload.employees || [],
          timeEntries: payload.timeEntries || [],
          payRuns: payload.payRuns || [],
          payslips: payload.payslips || [],
        }).catch(console.error);
      }

      setNotification({
        message: 'Payroll backup restored successfully!',
        type: 'success',
      });
      return true;
    } catch (e) {
      console.error('Import error:', e);
      return false;
    }
  };

  // Restore from internal vault backup
  const restoreFromVaultBackup = (): boolean => {
    try {
      const saved = localStorage.getItem(VAULT_STORAGE_KEY);
      if (!saved) return false;
      const parsed = JSON.parse(saved);
      return importFullBackup(parsed);
    } catch {
      return false;
    }
  };

  return (
    <PayrollContext.Provider
      value={{
        employees,
        timeEntries,
        payRuns: payHistory.payRuns,
        payslips: payHistory.payslips,
        companySettings,
        activeTab,
        selectedPayslip,
        notification,
        currentUser,
        authLoading,
        isCloudConnected,
        isSyncing,
        lastSyncTime,
        hasVaultBackup,
        signInWithGoogleAuth,
        signOutAuth,
        pushAllToFirestore,
        setActiveTab,
        setSelectedPayslip,
        setNotification,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addTimeEntry,
        updateTimeEntry,
        deleteTimeEntry,
        approveTimeEntry,
        rejectTimeEntry,
        batchApproveTimeEntries,
        getEmployeeHoursForPeriod,
        processPayRun,
        updateCompanySettings,
        clearAllDataForNewBooking,
        loadDemoSampleData,
        resetToDemoData,
        exportFullBackup,
        importFullBackup,
        restoreFromVaultBackup,
      }}
    >
      {children}
    </PayrollContext.Provider>
  );
};

export const usePayroll = (): PayrollContextType => {
  const context = useContext(PayrollContext);
  if (!context) {
    throw new Error('usePayroll must be used within a PayrollProvider');
  }
  return context;
};
