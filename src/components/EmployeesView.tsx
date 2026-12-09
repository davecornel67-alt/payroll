import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Building,
  Mail,
  Phone,
  DollarSign,
  CreditCard,
  Edit2,
  Trash2,
  CheckCircle,
  X,
  Shield,
  Heart,
} from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import {
  CustomDeduction,
  Employee,
  EmployeeStatus,
  EmploymentType,
  PayType,
  TaxFilingStatus,
} from '../types/payroll';
import { formatCurrency } from '../utils/payrollCalculator';
import { ConfirmModal } from './ConfirmModal';

export const EmployeesView: React.FC = () => {
  const { employees, companySettings, addEmployee, updateEmployee, deleteEmployee } = usePayroll();

  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedPayType, setSelectedPayType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  // Quick state for adding a deduction inside employee modal
  const [newDedName, setNewDedName] = useState('');
  const [newDedAmount, setNewDedAmount] = useState<number | ''>('');
  const [newDedType, setNewDedType] = useState<'pre_tax' | 'post_tax'>('post_tax');
  const [newDedCategory, setNewDedCategory] = useState<'retirement' | 'medical' | 'loan' | 'union' | 'garnishment' | 'other'>('loan');

  // Form State
  const initialForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    department: 'Engineering',
    employmentType: 'full_time' as EmploymentType,
    payType: 'salary' as PayType,
    payRate: 85000,
    overtimeMultiplier: 1.5,
    doubleOvertimeMultiplier: 2.0,
    status: 'active' as EmployeeStatus,
    hireDate: new Date().toISOString().split('T')[0],
    taxFilingStatus: 'single' as TaxFilingStatus,
    federalAllowances: 1,
    stateTaxRate: 5.0,
    additionalFederalWithholding: 0,
    benefits: {
      healthMonthly: 120,
      retirement401kPct: 5,
      dentalMonthly: 25,
      visionMonthly: 10,
    },
    customDeductions: [] as CustomDeduction[],
    bankAccount: {
      bankName: 'Chase Bank',
      accountNumberLast4: '4321',
      routingNumberLast4: '0210',
      paymentMethod: 'direct_deposit' as 'direct_deposit' | 'check',
    },
    ssnLast4: '1234',
    avatarColor: 'bg-indigo-600',
  };

  const [formData, setFormData] = useState(initialForm);

  const departments = Array.from(new Set(employees.map((e) => e.department)));

  const filteredEmployees = employees.filter((emp) => {
    if (selectedDept !== 'all' && emp.department !== selectedDept) return false;
    if (selectedPayType !== 'all' && emp.payType !== selectedPayType) return false;
    if (selectedStatus !== 'all' && emp.status !== selectedStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q);
      const matchEmail = emp.email.toLowerCase().includes(q);
      const matchRole = emp.role.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchRole) return false;
    }
    return true;
  });

  const handleOpenAdd = () => {
    setFormData(initialForm);
    setEditingEmployee(null);
    setNewDedName('');
    setNewDedAmount('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setNewDedName('');
    setNewDedAmount('');
    setFormData({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone,
      role: emp.role,
      department: emp.department,
      employmentType: emp.employmentType,
      payType: emp.payType,
      payRate: emp.payRate,
      overtimeMultiplier: emp.overtimeMultiplier || 1.5,
      doubleOvertimeMultiplier: emp.doubleOvertimeMultiplier || 2.0,
      status: emp.status,
      hireDate: emp.hireDate,
      taxFilingStatus: emp.taxFilingStatus,
      federalAllowances: emp.federalAllowances,
      stateTaxRate: emp.stateTaxRate,
      additionalFederalWithholding: emp.additionalFederalWithholding,
      benefits: { ...emp.benefits },
      customDeductions: emp.customDeductions ? [...emp.customDeductions] : [],
      bankAccount: { ...emp.bankAccount },
      ssnLast4: emp.ssnLast4,
      avatarColor: emp.avatarColor,
    });
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, formData);
    } else {
      const avatarColors = [
        'bg-indigo-600',
        'bg-emerald-600',
        'bg-rose-600',
        'bg-amber-600',
        'bg-cyan-600',
        'bg-purple-600',
        'bg-teal-600',
      ];
      const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
      addEmployee({
        ...formData,
        avatarColor: randomColor,
      });
    }
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Employee Directory & Compensation
          </h2>
          <p className="text-sm text-slate-500">
            Manage employee payroll profiles, wage structures, W-4 tax withholding, and benefit elections.
          </p>
        </div>

        <button
          id="btn-add-employee"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll New Employee</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Department selector */}
          <select
            id="filter-emp-dept"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Departments ({departments.length})</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Pay Type selector */}
          <select
            id="filter-emp-paytype"
            value={selectedPayType}
            onChange={(e) => setSelectedPayType(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Pay Types</option>
            <option value="salary">Salaried Staff</option>
            <option value="hourly">Hourly Staff</option>
          </select>

          {/* Status selector */}
          <select
            id="filter-emp-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="on_leave">On Leave</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="search-employees"
            type="text"
            placeholder="Search name, role, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Role & Dept</th>
                <th className="py-3 px-4">Compensation</th>
                <th className="py-3 px-4">Tax / W-4 Status</th>
                <th className="py-3 px-4">Benefits</th>
                <th className="py-3 px-4">Disbursement Method</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No employees found matching the filters.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full text-white font-bold flex items-center justify-center text-xs ${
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
                          <div className="text-[11px] text-slate-400">{emp.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{emp.role}</div>
                      <div className="text-[11px] text-slate-500">
                        {emp.department} &bull; <span className="capitalize">{emp.employmentType.replace('_', ' ')}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">
                        {emp.payType === 'hourly'
                          ? `${formatCurrency(emp.payRate, companySettings.currencySymbol)}/hr`
                          : `${formatCurrency(emp.payRate, companySettings.currencySymbol)}/yr`}
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">
                        {emp.payType} &bull; {emp.overtimeMultiplier || 1.5}x / {emp.doubleOvertimeMultiplier || 2.0}x OT
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-800 capitalize font-medium">
                        {emp.taxFilingStatus.replace('_', ' ')} ({emp.federalAllowances} allow.)
                      </div>
                      <div className="text-[11px] text-slate-400">
                        State: {emp.stateTaxRate}% &bull; SSN: ***-**-{emp.ssnLast4}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-700">
                        Pension: <span className="font-semibold">{emp.benefits.retirement401kPct}%</span>
                        {emp.benefits.healthMonthly > 0 && (
                          <span className="text-slate-500 text-[11px] ml-1.5">
                            &bull; Med: {formatCurrency(emp.benefits.healthMonthly, companySettings.currencySymbol)}/mo
                          </span>
                        )}
                      </div>
                      {(emp.customDeductions || []).length > 0 ? (
                        <div className="mt-1 flex flex-wrap gap-1">
                          <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            {emp.customDeductions?.length} recurring ded. ({formatCurrency(emp.customDeductions?.reduce((s, d) => s + d.amount, 0) || 0, companySettings.currencySymbol)})
                          </span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">
                          Standard benefits
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-800 font-medium">{emp.bankAccount.bankName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Acct: ****{emp.bankAccount.accountNumberLast4}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {emp.status === 'active' && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                          Active
                        </span>
                      )}
                      {emp.status === 'on_leave' && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                          On Leave
                        </span>
                      )}
                      {emp.status === 'terminated' && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                          Terminated
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          id={`btn-edit-emp-${emp.id}`}
                          onClick={() => handleOpenEdit(emp)}
                          title="Edit Employee"
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`btn-del-emp-${emp.id}`}
                          onClick={() => setEmployeeToDelete(emp)}
                          title="Delete Employee"
                          className="p-1.5 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!employeeToDelete}
        title="Remove Employee from Payroll?"
        message={`Are you sure you want to remove ${employeeToDelete?.firstName} ${employeeToDelete?.lastName} (${employeeToDelete?.role}) from the active roster?

Their historical payslips will remain archived.`}
        confirmLabel="Remove Employee"
        cancelLabel="Keep Employee"
        variant="danger"
        onConfirm={() => {
          if (employeeToDelete) {
            deleteEmployee(employeeToDelete.id);
            setEmployeeToDelete(null);
          }
        }}
        onCancel={() => setEmployeeToDelete(null)}
      />

      {/* Add / Edit Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  {editingEmployee ? 'Edit Employee Compensation & Records' : 'Enroll New Employee'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              {/* Personal Info */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  1. Identity & Contact Details
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">SSN (Last 4 Digits)</label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={formData.ssnLast4}
                      onChange={(e) => setFormData({ ...formData, ssnLast4: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Job & Compensation */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  2. Role & Wage Structure
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title / Role</label>
                    <input
                      type="text"
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                    <input
                      type="text"
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type</label>
                    <select
                      value={formData.employmentType}
                      onChange={(e) => setFormData({ ...formData, employmentType: e.target.value as EmploymentType })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="full_time">Full-Time</option>
                      <option value="part_time">Part-Time</option>
                      <option value="contractor">1099 Contractor</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Pay Type</label>
                    <select
                      value={formData.payType}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          payType: e.target.value as PayType,
                          payRate: e.target.value === 'hourly' ? 45 : 90000,
                        })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="salary">Annual Salary ({companySettings.currencySymbol}/yr)</option>
                      <option value="hourly">Hourly Rate ({companySettings.currencySymbol}/hr)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {formData.payType === 'hourly'
                        ? `Hourly Wage (${companySettings.currencySymbol}/hr)`
                        : `Base Annual Salary (${companySettings.currencySymbol})`}
                    </label>
                    <input
                      type="number"
                      step={formData.payType === 'hourly' ? '0.5' : '1000'}
                      min="0"
                      required
                      value={formData.payRate}
                      onChange={(e) => setFormData({ ...formData, payRate: parseFloat(e.target.value) || 0 })}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-amber-700 mb-1">
                      Overtime (1.5x)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="3.0"
                      value={formData.overtimeMultiplier}
                      onChange={(e) =>
                        setFormData({ ...formData, overtimeMultiplier: parseFloat(e.target.value) || 1.5 })
                      }
                      className="w-full text-xs border border-amber-300 rounded-lg p-2 font-mono text-amber-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-purple-700 mb-1">
                      Double OT (2.0x Sun/Hol)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="3.0"
                      value={formData.doubleOvertimeMultiplier}
                      onChange={(e) =>
                        setFormData({ ...formData, doubleOvertimeMultiplier: parseFloat(e.target.value) || 2.0 })
                      }
                      className="w-full text-xs border border-purple-300 bg-purple-50/20 rounded-lg p-2 font-mono text-purple-900 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Tax & Withholding */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  3. W-4 Tax Status & Withholding
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Filing Status</label>
                    <select
                      value={formData.taxFilingStatus}
                      onChange={(e) =>
                        setFormData({ ...formData, taxFilingStatus: e.target.value as TaxFilingStatus })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="single">Single</option>
                      <option value="married">Married Filing Jointly</option>
                      <option value="head_of_household">Head of Household</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Federal Allowances
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={formData.federalAllowances}
                      onChange={(e) =>
                        setFormData({ ...formData, federalAllowances: parseInt(e.target.value) || 0 })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      State Tax Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="15"
                      value={formData.stateTaxRate}
                      onChange={(e) =>
                        setFormData({ ...formData, stateTaxRate: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Benefits & Deductions */}
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    4. Pre-Tax Benefit Elections
                  </h4>
                  <div className="grid grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pension / 401k (%)
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="50"
                        value={formData.benefits.retirement401kPct}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            benefits: {
                              ...formData.benefits,
                              retirement401kPct: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Medical Aid ({companySettings.currencySymbol}/mo)
                      </label>
                      <input
                        type="number"
                        step="10"
                        min="0"
                        value={formData.benefits.healthMonthly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            benefits: {
                              ...formData.benefits,
                              healthMonthly: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Dental ({companySettings.currencySymbol}/mo)
                      </label>
                      <input
                        type="number"
                        step="5"
                        min="0"
                        value={formData.benefits.dentalMonthly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            benefits: {
                              ...formData.benefits,
                              dentalMonthly: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Vision ({companySettings.currencySymbol}/mo)
                      </label>
                      <input
                        type="number"
                        step="5"
                        min="0"
                        value={formData.benefits.visionMonthly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            benefits: {
                              ...formData.benefits,
                              visionMonthly: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Recurring Deductions Manager */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h5 className="text-xs font-bold text-slate-800">
                        Recurring Custom Deductions
                      </h5>
                      <p className="text-[11px] text-slate-500">
                        Deductions for loans, union subscriptions, garnishments, or voluntary plans.
                      </p>
                    </div>
                    <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600 font-semibold">
                      {(formData.customDeductions || []).length} recurring
                    </span>
                  </div>

                  {/* List of active deductions */}
                  {(formData.customDeductions || []).length > 0 ? (
                    <div className="space-y-1.5 mb-3">
                      {formData.customDeductions.map((ded) => (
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
                            <span className="text-[11px] text-slate-400 capitalize">({ded.category})</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-slate-900">
                              {formatCurrency(ded.amount, companySettings.currencySymbol)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  customDeductions: formData.customDeductions.filter((d) => d.id !== ded.id),
                                });
                              }}
                              className="text-slate-400 hover:text-rose-600 transition cursor-pointer p-0.5"
                              title="Remove Deduction"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-2 text-xs text-slate-400 italic mb-2">
                      No recurring deductions added yet. Use the inputs below to add one.
                    </div>
                  )}

                  {/* Add Deduction Row */}
                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Deduction Name (e.g. Staff Loan Repayment)"
                      value={newDedName}
                      onChange={(e) => setNewDedName(e.target.value)}
                      className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-800 flex-1 min-w-[140px] focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />

                    <select
                      value={newDedType}
                      onChange={(e) => setNewDedType(e.target.value as 'pre_tax' | 'post_tax')}
                      className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                    >
                      <option value="post_tax">Post-Tax (Loan, Union, Garnishment)</option>
                      <option value="pre_tax">Pre-Tax (Retirement, Medical)</option>
                    </select>

                    <select
                      value={newDedCategory}
                      onChange={(e) => setNewDedCategory(e.target.value as any)}
                      className="text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                    >
                      <option value="loan">Staff Loan</option>
                      <option value="union">Union Dues</option>
                      <option value="garnishment">Garnishment</option>
                      <option value="retirement">Retirement</option>
                      <option value="medical">Medical</option>
                      <option value="other">Other</option>
                    </select>

                    <div className="relative w-24">
                      <input
                        type="number"
                        placeholder="Amount"
                        min="0"
                        step="10"
                        value={newDedAmount}
                        onChange={(e) => setNewDedAmount(e.target.value ? parseFloat(e.target.value) : '')}
                        className="w-full text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!newDedName.trim() || !newDedAmount || Number(newDedAmount) <= 0) return;
                        const newEntry: CustomDeduction = {
                          id: `cd-${Date.now().toString().slice(-5)}`,
                          name: newDedName.trim(),
                          type: newDedType,
                          category: newDedCategory,
                          amount: Number(newDedAmount),
                        };
                        setFormData({
                          ...formData,
                          customDeductions: [...(formData.customDeductions || []), newEntry],
                        });
                        setNewDedName('');
                        setNewDedAmount('');
                      }}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      + Add Deduction
                    </button>
                  </div>
                </div>
              </div>

              {/* Direct Deposit */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  5. Bank Disbursement
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      required
                      value={formData.bankAccount.bankName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankAccount: { ...formData.bankAccount, bankName: e.target.value },
                        })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Account No. (Last 4)
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={formData.bankAccount.accountNumberLast4}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankAccount: {
                            ...formData.bankAccount,
                            accountNumberLast4: e.target.value,
                          },
                        })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Routing No. (Last 4)
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={formData.bankAccount.routingNumberLast4}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankAccount: {
                            ...formData.bankAccount,
                            routingNumberLast4: e.target.value,
                          },
                        })
                      }
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-employee"
                  className="px-5 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition shadow-xs cursor-pointer"
                >
                  {editingEmployee ? 'Save Changes' : 'Enroll Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
