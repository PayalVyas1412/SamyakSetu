import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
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
  ProcessRow,
  CreateProcessRequest,
  UpdateProcessRequest,
  ProcessStatus,
} from '../../interfaces/process.interface';
import { ProcessService } from '../../services/process.service';

// Register All AG Grid Community Modules for AG Grid v36 compatibility
ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-process-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './process-list.html',
  styleUrl: './process-list.scss',
})
export class ProcessList implements OnInit {
  readonly rows = signal<ProcessRow[]>([]);
  readonly searchTerm = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly isDeleteModalOpen = signal(false);
  readonly processToDeleteId = signal<string | number | null>(null);
  readonly processToDeleteName = signal('');
  readonly isDeleting = signal(false);
  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingProcessId = signal<string | number | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');
  readonly processForm: FormGroup;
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
      headerName: 'Process Name',
      field: 'processName',
      flex: 2,
    },
    {
      headerName: 'Rate (₹)',
      field: 'rate',
      flex: 1,
      valueFormatter: (params: ValueFormatterParams) => {
        if (params.value === null || params.value === undefined) return '-';
        return `₹${Number(params.value).toFixed(2)}`;
      },
    },
    {
      headerName: 'Status',
      field: 'status',
      flex: 1,
      cellRenderer: (params: ICellRendererParams) => {
        const status = params.value || 'Inactive';
        const badge = document.createElement('span');
        badge.className = `status-badge ${status.toLowerCase()}`;
        badge.innerText = status;
        return badge;
      },
    },
    {
      headerName: 'Created Date',
      field: 'createdDate',
      flex: 1.5,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        return new Date(params.value).toLocaleDateString();
      },
    },
    {
      headerName: 'Actions',
      field: 'id',
      flex: 1.2,
      sortable: false,
      filter: false,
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
            const rowId = params.data.id ?? params.data.ID;
            params.context.componentParent.editProcess(rowId);
          }
        });
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerText = 'Delete';
        deleteBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent && params.data) {
            const rowId = params.data.id ?? params.data.ID;
            params.context.componentParent.deleteProcess(rowId);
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
        row.processName.toLowerCase().includes(term) ||
        row.status.toLowerCase().includes(term)
      );
    });
  });
  constructor(
    private readonly router: Router,
    private readonly processService: ProcessService,
    private readonly fb: FormBuilder
  ) {
    this.processForm = this.fb.group({
      processName: ['', [Validators.required, Validators.minLength(2)]],
      rate: [0, [Validators.required, Validators.min(0)]],
      status: ['Active', [Validators.required]],
      description: [''],
    });
  }
  ngOnInit(): void {
    this.loadProcesses();
  }
  /**
   * Fetches real records directly from the database API.
   */
  loadProcesses(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.processService.getAll().subscribe({
      next: (data: ProcessRow[]) => {
        this.rows.set(data || []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        console.error('Failed to load processes from database:', err);
        this.errorMessage.set(
          'Could not fetch process records from the database.'
        );
        this.rows.set([]);
        this.isLoading.set(false);
      },
    });
  }
  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
  addProcess(): void {
    this.openAddModal();
  }
  editProcess(id: string | number): void {
    this.openEditModal(id);
  }

  openAddModal(): void {
    this.formMode.set('add');
    this.editingProcessId.set(null);
    this.formErrorMessage.set('');
    this.processForm.reset({
      processName: '',
      rate: 0,
      status: 'Active',
      description: '',
    });
    this.isFormModalOpen.set(true);
  }

  openEditModal(id: string | number): void {
    const row = this.rows().find((r) => r.id === id || (r as any).ID === id);
    if (!row) return;
    this.formMode.set('edit');
    this.editingProcessId.set(id);
    this.formErrorMessage.set('');
    this.processForm.reset({
      processName: row.processName,
      rate: row.rate,
      status: row.status || 'Active',
      description: row.description || '',
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    if (this.isSaving()) return;
    this.isFormModalOpen.set(false);
    this.formErrorMessage.set('');
  }

  toggleStatus(event: Event): void {
    const input = event.target as HTMLInputElement;
    const nextStatus: ProcessStatus = input.checked ? 'Active' : 'Inactive';
    this.processForm.patchValue({ status: nextStatus });
  }

  saveProcess(): void {
    this.processForm.markAllAsTouched();
    if (this.processForm.invalid) {
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set('');
    const formVal = this.processForm.value;

    if (this.formMode() === 'edit' && this.editingProcessId()) {
      const payload: UpdateProcessRequest = {
        processName: formVal.processName.trim(),
        rate: Number(formVal.rate),
        status: formVal.status,
        description: formVal.description ? formVal.description.trim() : undefined,
      };
      this.processService.update(this.editingProcessId()!, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadProcesses();
        },
        error: (err: unknown) => {
          console.error('Failed to update process:', err);
          this.formErrorMessage.set('Failed to update process. Please try again.');
          this.isSaving.set(false);
        },
      });
    } else {
      const payload: CreateProcessRequest = {
        processName: formVal.processName.trim(),
        rate: Number(formVal.rate),
        status: formVal.status,
        description: formVal.description ? formVal.description.trim() : undefined,
      };
      this.processService.create(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadProcesses();
        },
        error: (err: unknown) => {
          console.error('Failed to create process:', err);
          this.formErrorMessage.set('Failed to create process. Please try again.');
          this.isSaving.set(false);
        },
      });
    }
  }
  deleteProcess(id: string | number): void {
    const row = this.rows().find((r) => r.id === id || (r as any).ID === id);
    this.processToDeleteId.set(id);
    this.processToDeleteName.set(row ? row.processName : 'this process');
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    if (this.isDeleting()) return;
    this.isDeleteModalOpen.set(false);
    this.processToDeleteId.set(null);
    this.processToDeleteName.set('');
  }

  confirmDeleteProcess(): void {
    const id = this.processToDeleteId();
    if (id === null || id === undefined) return;
    this.isDeleting.set(true);
    this.processService.delete(id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.closeDeleteModal();
        this.loadProcesses();
      },
      error: (err: unknown) => {
        console.error('Failed to delete process:', err);
        this.isDeleting.set(false);
        alert('Failed to delete process. Please try again.');
      },
    });
  }
}