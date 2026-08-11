export interface EmployeeRow {
  id: string;
  employeeCode: string;
  employeeName: string;
  mobileno: string;
  email: string;
  Address?: string;
  Shift?: string;
  Department?: string;
  Designation?: string;
  DOJ?: string;
  process?: string;
  processId?: string;
  createdOn?: string;
  modifiedOn?: string;
  createdBy?: string;
}

export interface CreateEmployeeRequest {
  employeeCode: string;
  employeeName: string;
  mobileno: string;
  email: string;
  Address?: string;
  Shift?: string;
  Department?: string;
  Designation?: string;
  DOJ?: string;
  process?: string;
  processId?: string;
  createdBy?: string;
}

export interface UpdateEmployeeRequest {
  employeeCode: string;
  employeeName: string;
  mobileno: string;
  email: string;
  Address?: string;
  Shift?: string;
  Department?: string;
  Designation?: string;
  DOJ?: string;
  process?: string;
  processId?: string;
  createdBy?: string;
}
