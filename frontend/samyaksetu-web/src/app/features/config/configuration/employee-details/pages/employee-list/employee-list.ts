import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { AgGridAngular } from 'ag-grid-angular';
import {
  AllCommunityModule,
  ColDef,
  ICellRendererParams,
  ValueFormatterParams,
  ModuleRegistry,
} from 'ag-grid-community';
import {
  EmployeeRow,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
} from '../../interfaces/employee.interface';
import { EmployeeService } from '../../services/employee.service';
import { ProcessRow } from '../../../process-master/interfaces/process.interface';
import { ProcessService } from '../../../process-master/services/process.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.scss',
})
export class EmployeeList implements OnInit {
  readonly rows = signal<EmployeeRow[]>([]);
  readonly masterProcesses = signal<ProcessRow[]>([]);
  readonly searchTerm = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly isDeleteModalOpen = signal(false);
  readonly employeeToDeleteId = signal<string | null>(null);
  readonly employeeToDeleteName = signal('');
  readonly isDeleting = signal(false);

  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingEmployeeId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');

  readonly employeeForm: FormGroup;
  readonly gridContext = { componentParent: this };
  readonly rowSelection = { mode: 'singleRow' as const };
  readonly pageSizeOptions = [10, 25, 50];

  readonly defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    flex: 1,
  };

  readonly columnDefs: ColDef[] = [
    {
      headerName: 'ID',
      field: 'id',
      hide: true,
    },
    {
      headerName: 'Employee Code',
      field: 'employeeCode',
      flex: 1,
      minWidth: 130,
    },
    {
      headerName: 'Employee Name',
      field: 'employeeName',
      flex: 1.5,
      minWidth: 160,
    },
    {
      headerName: 'Mobile No',
      field: 'mobileno',
      flex: 1,
      minWidth: 120,
    },
    {
      headerName: 'Email Address',
      field: 'email',
      flex: 1.3,
      minWidth: 160,
    },
    {
      headerName: 'Shift',
      field: 'Shift',
      flex: 0.8,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        return `Shift ${params.value}`;
      },
    },
    {
      headerName: 'Process',
      field: 'process',
      flex: 1.1,
      minWidth: 130,
      valueFormatter: (params: ValueFormatterParams) =>
        params.value || '-',
    },
    {
      headerName: 'Department',
      field: 'Department',
      flex: 1,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) =>
        params.value || '-',
    },
    {
      headerName: 'Designation',
      field: 'Designation',
      flex: 1,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) =>
        params.value || '-',
    },
    {
      headerName: 'DOJ',
      field: 'DOJ',
      flex: 1,
      minWidth: 110,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        return params.value;
      },
    },
    {
      headerName: 'Actions',
      field: 'actions',
      sortable: false,
      filter: false,
      flex: 1.1,
      minWidth: 150,
      cellRenderer: (params: ICellRendererParams) => {
        const container = document.createElement('div');
        container.className = 'action-buttons';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-edit';
        editBtn.innerText = 'Edit';
        editBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent && params.data) {
            params.context.componentParent.editEmployee(params.data.id);
          }
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerText = 'Delete';
        deleteBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent && params.data) {
            params.context.componentParent.deleteEmployee(params.data.id);
          }
        });

        container.appendChild(editBtn);
        container.appendChild(deleteBtn);
        return container;
      },
    },
  ];

  readonly filteredRows = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.rows();
    }
    return this.rows().filter((row) => {
      return (
        (row.employeeCode &&
          row.employeeCode.toLowerCase().includes(term)) ||
        (row.employeeName &&
          row.employeeName.toLowerCase().includes(term)) ||
        (row.mobileno && row.mobileno.toLowerCase().includes(term)) ||
        (row.email && row.email.toLowerCase().includes(term)) ||
        (row.Department &&
          row.Department.toLowerCase().includes(term)) ||
        (row.Designation &&
          row.Designation.toLowerCase().includes(term)) ||
        (row.Shift && row.Shift.toLowerCase().includes(term)) ||
        (row.process && row.process.toLowerCase().includes(term))
      );
    });
  });

  constructor(
    private readonly employeeService: EmployeeService,
    private readonly processService: ProcessService,
    private readonly fb: FormBuilder
  ) {
    this.employeeForm = this.fb.group({
      employeeCode: ['', [Validators.required]],
      employeeName: ['', [Validators.required, Validators.minLength(2)]],
      mobileno: ['', [Validators.required, Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.email]],
      Shift: [''],
      process: [''],
      Department: [''],
      Designation: [''],
      DOJ: [''],
      Address: [''],
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadProcesses();
  }

  loadProcesses(): void {
    this.processService.getAll().subscribe({
      next: (data) => {
        this.masterProcesses.set(data);
      },
      error: (err) => {
        console.error('Failed to load processes:', err);
      },
    });
  }

  loadEmployees(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.employeeService.getAll().subscribe({
      next: (data) => {
        this.rows.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set(
          'Failed to load employee details. Please check server connection.'
        );
        this.isLoading.set(false);
      },
    });
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value || '');
  }

  addEmployee(): void {
    this.formMode.set('add');
    this.editingEmployeeId.set(null);
    this.formErrorMessage.set('');
    this.employeeForm.reset({
      employeeCode: '',
      employeeName: '',
      mobileno: '',
      email: '',
      Shift: '',
      process: '',
      Department: '',
      Designation: '',
      DOJ: '',
      Address: '',
    });
    this.isFormModalOpen.set(true);
  }

  editEmployee(id: string): void {
    const target = this.rows().find((emp) => emp.id === id);
    if (!target) return;

    const matchedProcess = this.masterProcesses().find(
      (p) =>
        p.id === target.processId ||
        p.id === target.process ||
        p.processName === target.process
    );
    const processVal = matchedProcess
      ? matchedProcess.id
      : target.processId || target.process || '';

    this.formMode.set('edit');
    this.editingEmployeeId.set(id);
    this.formErrorMessage.set('');
    this.employeeForm.patchValue({
      employeeCode: target.employeeCode || '',
      employeeName: target.employeeName || '',
      mobileno: target.mobileno || '',
      email: target.email || '',
      Shift: target.Shift || '',
      process: processVal,
      Department: target.Department || '',
      Designation: target.Designation || '',
      DOJ: target.DOJ || '',
      Address: target.Address || '',
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingEmployeeId.set(null);
    this.formErrorMessage.set('');
  }

  saveEmployee(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set('');

    const formVal = this.employeeForm.value;

    if (this.formMode() === 'add') {
      const payload: CreateEmployeeRequest = {
        employeeCode: formVal.employeeCode,
        employeeName: formVal.employeeName,
        mobileno: formVal.mobileno,
        email: formVal.email,
        Shift: formVal.Shift || '',
        process: formVal.process || '',
        Department: formVal.Department || '',
        Designation: formVal.Designation || '',
        DOJ: formVal.DOJ || '',
        Address: formVal.Address || '',
        createdBy: 'ADMIN',
      };

      this.employeeService.create(payload).subscribe({
        next: (created) => {
          this.rows.update((list) => [created, ...list]);
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          this.isSaving.set(false);
          const msg =
            err?.error?.detail ||
            'Failed to save employee. Please try again.';
          this.formErrorMessage.set(msg);
        },
      });
    } else {
      const targetId = this.editingEmployeeId();
      if (!targetId) return;

      const payload: UpdateEmployeeRequest = {
        employeeCode: formVal.employeeCode,
        employeeName: formVal.employeeName,
        mobileno: formVal.mobileno,
        email: formVal.email,
        Shift: formVal.Shift || '',
        process: formVal.process || '',
        Department: formVal.Department || '',
        Designation: formVal.Designation || '',
        DOJ: formVal.DOJ || '',
        Address: formVal.Address || '',
        createdBy: 'ADMIN',
      };

      this.employeeService.update(targetId, payload).subscribe({
        next: (updated) => {
          this.rows.update((list) =>
            list.map((item) => (item.id === targetId ? updated : item))
          );
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          this.isSaving.set(false);
          const msg =
            err?.error?.detail ||
            'Failed to update employee. Please try again.';
          this.formErrorMessage.set(msg);
        },
      });
    }
  }

  deleteEmployee(id: string): void {
    const target = this.rows().find((emp) => emp.id === id);
    if (!target) return;

    this.employeeToDeleteId.set(id);
    this.employeeToDeleteName.set(target.employeeName);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.employeeToDeleteId.set(null);
    this.employeeToDeleteName.set('');
  }

  confirmDelete(): void {
    const targetId = this.employeeToDeleteId();
    if (!targetId) return;

    this.isDeleting.set(true);
    this.employeeService.delete(targetId).subscribe({
      next: () => {
        this.rows.update((list) =>
          list.filter((emp) => emp.id !== targetId)
        );
        this.isDeleting.set(false);
        this.closeDeleteModal();
      },
      error: () => {
        this.isDeleting.set(false);
        this.closeDeleteModal();
      },
    });
  }
}
