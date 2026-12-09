import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  deleteDoc,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  CompanySettings,
  Employee,
  PayRun,
  Payslip,
  TimeEntry,
} from '../types/payroll';

// 1. Company Settings
export function subscribeToSettings(
  onData: (settings: CompanySettings | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'settings/company';
  const docRef = doc(db, 'settings', 'company');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as CompanySettings);
      } else {
        onData(null);
      }
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveSettingsToFirestore(settings: CompanySettings): Promise<void> {
  const path = 'settings/company';
  try {
    const docRef = doc(db, 'settings', 'company');
    await setDoc(docRef, settings, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// 2. Employees
export function subscribeToEmployees(
  onData: (employees: Employee[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'employees';
  const collRef = collection(db, 'employees');
  return onSnapshot(
    collRef,
    (snapshot) => {
      const list: Employee[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Employee);
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveEmployeeToFirestore(emp: Employee): Promise<void> {
  const path = `employees/${emp.id}`;
  try {
    const docRef = doc(db, 'employees', emp.id);
    await setDoc(docRef, emp, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEmployeeFromFirestore(empId: string): Promise<void> {
  const path = `employees/${empId}`;
  try {
    const docRef = doc(db, 'employees', empId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 3. Time Entries
export function subscribeToTimeEntries(
  onData: (entries: TimeEntry[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'timeEntries';
  const collRef = collection(db, 'timeEntries');
  return onSnapshot(
    collRef,
    (snapshot) => {
      const list: TimeEntry[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as TimeEntry);
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveTimeEntryToFirestore(entry: TimeEntry): Promise<void> {
  const path = `timeEntries/${entry.id}`;
  try {
    const docRef = doc(db, 'timeEntries', entry.id);
    await setDoc(docRef, entry, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTimeEntryFromFirestore(entryId: string): Promise<void> {
  const path = `timeEntries/${entryId}`;
  try {
    const docRef = doc(db, 'timeEntries', entryId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 4. Pay Runs
export function subscribeToPayRuns(
  onData: (payRuns: PayRun[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'payRuns';
  const collRef = collection(db, 'payRuns');
  return onSnapshot(
    collRef,
    (snapshot) => {
      const list: PayRun[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as PayRun);
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePayRunToFirestore(run: PayRun): Promise<void> {
  const path = `payRuns/${run.id}`;
  try {
    const docRef = doc(db, 'payRuns', run.id);
    await setDoc(docRef, run, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// 5. Payslips
export function subscribeToPayslips(
  onData: (payslips: Payslip[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'payslips';
  const collRef = collection(db, 'payslips');
  return onSnapshot(
    collRef,
    (snapshot) => {
      const list: Payslip[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Payslip);
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePayslipToFirestore(payslip: Payslip): Promise<void> {
  const path = `payslips/${payslip.id}`;
  try {
    const docRef = doc(db, 'payslips', payslip.id);
    await setDoc(docRef, payslip, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// 6. Bulk / Seed Synchronization
export async function syncAllToFirestore(params: {
  settings: CompanySettings;
  employees: Employee[];
  timeEntries: TimeEntry[];
  payRuns: PayRun[];
  payslips: Payslip[];
}): Promise<void> {
  const batch = writeBatch(db);

  // Settings
  batch.set(doc(db, 'settings', 'company'), params.settings);

  // Employees
  params.employees.forEach((emp) => {
    batch.set(doc(db, 'employees', emp.id), emp);
  });

  // Time entries
  params.timeEntries.forEach((te) => {
    batch.set(doc(db, 'timeEntries', te.id), te);
  });

  // Pay runs
  params.payRuns.forEach((pr) => {
    batch.set(doc(db, 'payRuns', pr.id), pr);
  });

  // Payslips
  params.payslips.forEach((ps) => {
    batch.set(doc(db, 'payslips', ps.id), ps);
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'bulk_sync');
  }
}

// Check if database already has data
export async function checkHasCloudData(): Promise<boolean> {
  try {
    const snapshot = await getDocs(collection(db, 'employees'));
    return !snapshot.empty;
  } catch {
    return false;
  }
}

// Clear all records from Firestore to start fresh booking
export async function clearAllFirestoreData(cleanSettings?: CompanySettings): Promise<void> {
  const collections = ['employees', 'timeEntries', 'payRuns', 'payslips'];
  
  for (const colName of collections) {
    try {
      const snap = await getDocs(collection(db, colName));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => {
          batch.delete(d.ref);
        });
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, colName);
    }
  }

  if (cleanSettings) {
    try {
      await setDoc(doc(db, 'settings', 'company'), cleanSettings);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/company');
    }
  }
}

