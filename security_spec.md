# Security Specification for Payroll Management

## 1. Data Invariants
1. Only authenticated users can access and modify payroll data.
2. Company settings, employee profiles, time entries, pay runs, and payslips must satisfy strict structural typing, length limits, and ID regex constraints (`^[a-zA-Z0-9_\\-]+$`).
3. Updates cannot perform shadow writes or inject unauthorized properties.
4. Completed pay runs and paid payslips are protected against arbitrary state tampering.
5. All document ID path variables must be validated with `isValidId()`.

## 2. The Dirty Dozen Payloads & Test Scenarios
1. **Unauthenticated Read on Employees**: Anonymous unauthenticated attacker attempts `get /employees/emp-101`. Expected: PERMISSION_DENIED.
2. **Unauthenticated Read on Company Settings**: Attacker attempts `get /settings/company`. Expected: PERMISSION_DENIED.
3. **Ghost Field Injection on Employee Creation**: Attacker attempts `create /employees/emp-evil` with `{ isSuperAdmin: true, ... }`. Expected: PERMISSION_DENIED.
4. **Invalid Employee ID Poisoning**: Attacker passes ID with malicious characters `/employees/../hack` or > 128 chars. Expected: PERMISSION_DENIED.
5. **Oversized String Buffer in Employee Name**: Attacker sets `firstName` > 100 characters. Expected: PERMISSION_DENIED.
6. **Negative Pay Rate Attack**: Attacker attempts to update employee `payRate` to a negative number or NaN. Expected: PERMISSION_DENIED.
7. **Tampering with SSN Format**: Attacker sets `ssnLast4` to an invalid string length (!= 4). Expected: PERMISSION_DENIED.
8. **Time Entry Clock Manipulation**: Setting negative regular hours or negative overtime hours. Expected: PERMISSION_DENIED.
9. **Direct Write to System Admin Document**: Regular user attempts to elevate privileges in `/admins/{uid}`. Expected: PERMISSION_DENIED.
10. **Completed Pay Run Status Reversion**: Attempting to alter monetary totals or period dates of an already completed pay run. Expected: PERMISSION_DENIED.
11. **Payslip Monetary Tampering**: Attempting to update netPay or grossPay on a generated payslip. Expected: PERMISSION_DENIED.
12. **Blanket Query Scraping**: Attempting an unrestricted list query without authenticating. Expected: PERMISSION_DENIED.
