import React, { useState } from 'react';
import {
  Database,
  Download,
  Upload,
  Copy,
  Check,
  X,
  FileJson,
  Layers,
  HardDrive,
  Cloud,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';

interface DataInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataInspectorModal: React.FC<DataInspectorModalProps> = ({ isOpen, onClose }) => {
  const {
    employees,
    timeEntries,
    payRuns,
    payslips,
    companySettings,
    currentUser,
    isCloudConnected,
    lastSyncTime,
    exportFullBackup,
    importFullBackup,
    restoreFromVaultBackup,
    hasVaultBackup,
  } = usePayroll();

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'raw_json' | 'backup'>('overview');
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const fullDataPayload = {
    meta: {
      exportedAt: new Date().toISOString(),
      appName: 'Payroll Management',
      version: '1.0',
      firebaseProject: 'fine-accord-tds98',
      firestoreDatabaseId: 'ai-studio-payrollmanager-175d67e9-5fd8-4871-9d9b-2ee599b7c76f',
    },
    companySettings,
    employees,
    timeEntries,
    payRuns,
    payslips,
  };

  const jsonString = JSON.stringify(fullDataPayload, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    exportFullBackup();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const success = importFullBackup(parsed);
        if (success) {
          setImportStatus('Backup restored successfully!');
          setTimeout(() => setImportStatus(null), 3000);
        } else {
          setImportStatus('Error: Invalid payroll backup structure.');
        }
      } catch {
        setImportStatus('Error: Invalid JSON format.');
      }
    };
    reader.readAsText(file);
  };

  const handleManualImport = () => {
    try {
      const parsed = JSON.parse(importText);
      const success = importFullBackup(parsed);
      if (success) {
        setImportStatus('Backup restored successfully!');
        setImportText('');
        setTimeout(() => setImportStatus(null), 3000);
      } else {
        setImportStatus('Error: Invalid payroll backup structure.');
      }
    } catch {
      setImportStatus('Error: Invalid JSON syntax.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <Database className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Data Storage &amp; Backup Vault
              </h3>
              <p className="text-xs text-slate-500">
                Inspect captured payroll records, verify storage locations, or download local backups.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-100 pt-3 pb-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Storage Overview &amp; Counts
          </button>
          <button
            onClick={() => setActiveTab('raw_json')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              activeTab === 'raw_json'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Raw JSON Explorer
          </button>
          <button
            onClick={() => setActiveTab('backup')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              activeTab === 'backup'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Export / Import &amp; Vault
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {activeTab === 'overview' && (
            <div className="space-y-4 text-xs">
              {/* Where is my data saved card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-indigo-600" />
                  Primary Storage Locations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      1. Browser LocalStorage (Always Active)
                    </span>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      All additions and edits are instantly written to your browser’s protected key-value storage. Survives tab closures, browser restarts, and page reloads.
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      2. Firebase Firestore Database (Cloud)
                    </span>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      {currentUser
                        ? `Synced to cloud database (ai-studio-payrollmanager-...) as ${currentUser.email}. Real-time listeners active.`
                        : 'Currently in local storage mode. Click "Link Firebase" in the navbar to sync cloud records.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Record Summary Table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100/70 border-b border-slate-200 font-semibold text-slate-700 flex justify-between items-center">
                  <span>Captured Records Live Inventory</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    Total Storage Size: ~{(jsonString.length / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="divide-y divide-slate-100 bg-white">
                  <div className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Company Settings &amp; Tax Profile</div>
                      <div className="text-slate-500 text-[11px]">
                        {companySettings.companyName} &bull; Currency: {companySettings.currencySymbol} &bull; Cycle: {companySettings.payFrequency}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-slate-100 text-slate-800">
                      1 Document
                    </span>
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Enrolled Employees</div>
                      <div className="text-slate-500 text-[11px]">
                        Active workforce members, wage configurations, and W-4 withholding rules
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {employees.length} Records
                    </span>
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Timecard &amp; Shift Entries</div>
                      <div className="text-slate-500 text-[11px]">
                        Logged shift hours, overtime calculations, and manager approval statuses
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-amber-50 text-amber-800 border border-amber-100">
                      {timeEntries.length} Records
                    </span>
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Processed Pay Runs</div>
                      <div className="text-slate-500 text-[11px]">
                        Historical payroll batches, direct deposit disbursement summaries, and tax ledgers
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-100">
                      {payRuns.length} Batches
                    </span>
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Issued Electronic Payslips</div>
                      <div className="text-slate-500 text-[11px]">
                        Individual earnings statements with YTD accumulators and itemized deductions
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-slate-100 text-slate-800">
                      {payslips.length} Payslips
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'raw_json' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Full captured state JSON payload ({jsonString.length} bytes)
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Raw JSON'}</span>
                </button>
              </div>
              <pre className="p-4 bg-slate-900 text-emerald-400 font-mono text-[11px] rounded-xl overflow-x-auto max-h-[350px] leading-relaxed select-all">
                {jsonString}
              </pre>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4 text-xs">
              {importStatus && (
                <div
                  className={`p-3 rounded-lg font-semibold flex items-center gap-2 ${
                    importStatus.startsWith('Error')
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  <span>{importStatus}</span>
                </div>
              )}

              {/* Download Backup */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900">Download Offline Payroll Backup</h4>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Save a timestamped <code className="font-mono text-slate-700">.json</code> snapshot of your entire payroll database to your local computer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-xs cursor-pointer shrink-0"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download Backup (.json)</span>
                </button>
              </div>

              {/* Restore from Backup File */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900">Restore from Backup File</h4>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Upload a previously downloaded <code className="font-mono text-slate-700">.json</code> backup file to restore all employee and pay history records.
                  </p>
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold rounded-lg shadow-xs cursor-pointer">
                    <Upload className="w-4 h-4 text-indigo-600" />
                    <span>Upload &amp; Restore .json file</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Automatic Vault Snapshot */}
              {hasVaultBackup && (
                <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-indigo-950 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      Automatic Vault Recovery Snapshot Available
                    </h4>
                    <p className="text-indigo-800 text-[11px] mt-0.5">
                      A rolling safety snapshot was automatically preserved in browser storage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const restored = restoreFromVaultBackup();
                      if (restored) {
                        setImportStatus('Restored from automatic vault backup!');
                        setTimeout(() => setImportStatus(null), 3000);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Vault Snapshot</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="text-[11px] text-slate-500">
            {isCloudConnected ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Cloud className="w-3.5 h-3.5" />
                Live Cloud Sync Active &bull; {lastSyncTime || 'Connected'}
              </span>
            ) : (
              <span>Local Storage Mode &bull; Safe on browser refresh</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
