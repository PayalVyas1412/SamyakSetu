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
  BarcodeRow,
  CreateBarcodeRequest,
  UpdateBarcodeRequest,
} from '../../interfaces/barcode.interface';
import { BarcodeService } from '../../services/barcode.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-barcode-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './barcode-list.html',
  styleUrl: './barcode-list.scss',
})
export class BarcodeListComponent implements OnInit {
  readonly rows = signal<BarcodeRow[]>([]);
  readonly barcodeSearchTerm = signal('');
  readonly isSearchToggleActive = signal(true);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly isDeleteModalOpen = signal(false);
  readonly barcodeToDeleteId = signal<string | null>(null);
  readonly barcodeToDeleteName = signal('');
  readonly isDeleting = signal(false);

  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingBarcodeId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');

  readonly barcodeForm: FormGroup;
  readonly gridContext = { componentParent: this };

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
      headerName: 'Barcode',
      field: 'barcode',
      flex: 2,
      minWidth: 150,
    },
    {
      headerName: 'Created Date',
      field: 'createdDate',
      flex: 1.2,
      minWidth: 140,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        try {
          const d = new Date(params.value);
          return isNaN(d.getTime()) ? params.value : d.toLocaleString();
        } catch {
          return params.value;
        }
      },
    },
    {
      headerName: 'Modified Date',
      field: 'ModifiedDate',
      flex: 1.2,
      minWidth: 140,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        try {
          const d = new Date(params.value);
          return isNaN(d.getTime()) ? params.value : d.toLocaleString();
        } catch {
          return params.value;
        }
      },
    },
    {
      headerName: 'Created By',
      field: 'createdBy',
      flex: 1,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) => {
        return params.value || '-';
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
            params.context.componentParent.editBarcode(rowId);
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
            params.context.componentParent.deleteBarcode(rowId);
          }
        });
        container.appendChild(editBtn);
        container.appendChild(deleteBtn);
        return container;
      },
    },
  ];

  readonly filteredRows = computed(() => {
    const allRows = this.rows();
    const query = this.barcodeSearchTerm().trim().toLowerCase();
    if (!query) {
      return allRows;
    }
    return allRows.filter((row) =>
      (row.barcode || '').toLowerCase().includes(query)
    );
  });

  constructor(
    private readonly barcodeService: BarcodeService,
    private readonly fb: FormBuilder
  ) {
    this.barcodeForm = this.fb.group({
      barcode: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadBarcodes();
  }

  loadBarcodes(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.barcodeService.getAll().subscribe({
      next: (data) => {
        this.rows.set(data || []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        console.error('Failed to load barcodes:', err);
        this.rows.set([]);
        this.isLoading.set(false);
      },
    });
  }

  onBarcodeSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.barcodeSearchTerm.set(input.value);
  }

  toggleSearchActive(): void {
    this.isSearchToggleActive.set(!this.isSearchToggleActive());
  }

  openAddModal(): void {
    this.formMode.set('add');
    this.editingBarcodeId.set(null);
    this.formErrorMessage.set('');
    this.barcodeForm.reset({
      barcode: '',
    });
    this.isFormModalOpen.set(true);
  }

  editBarcode(id: string): void {
    const row = this.rows().find((item) => item.id === id);
    if (!row) return;

    this.formMode.set('edit');
    this.editingBarcodeId.set(id);
    this.formErrorMessage.set('');

    this.barcodeForm.patchValue({
      barcode: row.barcode || '',
    });

    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingBarcodeId.set(null);
    this.formErrorMessage.set('');
  }

  saveBarcode(): void {
    if (this.barcodeForm.invalid) {
      this.barcodeForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set('');

    const formVal = this.barcodeForm.value;

    if (this.formMode() === 'edit' && this.editingBarcodeId()) {
      const payload: UpdateBarcodeRequest = {
        barcode: formVal.barcode.trim(),
        createdBy: 'samyak_admin',
      };

      this.barcodeService.update(this.editingBarcodeId()!, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadBarcodes();
        },
        error: (err: unknown) => {
          console.error('Failed to update barcode:', err);
          this.formErrorMessage.set(
            'Failed to update barcode. Please try again.'
          );
          this.isSaving.set(false);
        },
      });
    } else {
      const payload: CreateBarcodeRequest = {
        barcode: formVal.barcode.trim(),
        createdBy: 'samyak_admin',
      };

      this.barcodeService.create(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadBarcodes();
        },
        error: (err: unknown) => {
          console.error('Failed to add barcode:', err);
          this.formErrorMessage.set(
            'Failed to add barcode. Please try again.'
          );
          this.isSaving.set(false);
        },
      });
    }
  }

  deleteBarcode(id: string): void {
    const row = this.rows().find((item) => item.id === id);
    if (!row) return;

    this.barcodeToDeleteId.set(id);
    this.barcodeToDeleteName.set(row.barcode || id);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.barcodeToDeleteId.set(null);
    this.barcodeToDeleteName.set('');
  }

  confirmDelete(): void {
    const id = this.barcodeToDeleteId();
    if (!id) return;

    this.isDeleting.set(true);
    this.barcodeService.delete(id).subscribe({
      next: () => {
        this.rows.update((current) => current.filter((r) => r.id !== id));
        this.isDeleting.set(false);
        this.closeDeleteModal();
      },
      error: (err: unknown) => {
        console.error('Failed to delete barcode:', err);
        this.isDeleting.set(false);
        this.closeDeleteModal();
      },
    });
  }
}
