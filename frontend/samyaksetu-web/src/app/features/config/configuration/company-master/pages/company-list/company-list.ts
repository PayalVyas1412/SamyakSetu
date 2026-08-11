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
  ModuleRegistry,
} from 'ag-grid-community';
import {
  CompanyRow,
  CreateCompanyRequest,
  UpdateCompanyRequest,
} from '../../interfaces/company.interface';
import { CompanyService } from '../../services/company.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-company-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './company-list.html',
  styleUrl: './company-list.scss',
})
export class CompanyList implements OnInit {
  readonly rows = signal<CompanyRow[]>([]);
  readonly searchTerm = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly isDeleteModalOpen = signal(false);
  readonly companyToDeleteId = signal<string | null>(null);
  readonly companyToDeleteName = signal('');
  readonly isDeleting = signal(false);
  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingCompanyId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');
  readonly companyForm: FormGroup;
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
    { headerName: 'Company Name', field: 'companyName', flex: 2 },
    { headerName: 'Short Name', field: 'shortName', flex: 1 },
    { headerName: 'Type', field: 'companyType', flex: 1 },
    { headerName: 'GST No', field: 'GSTno', flex: 1 },
    { headerName: 'Email', field: 'email', flex: 1.5 },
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
            params.context.componentParent.editCompany(rowId);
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
            params.context.componentParent.deleteCompany(rowId);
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
    if (!term) return this.rows();
    return this.rows().filter((row) =>
      row.companyName?.toLowerCase().includes(term) ||
      row.shortName?.toLowerCase().includes(term) ||
      row.email?.toLowerCase().includes(term) ||
      row.GSTno?.toLowerCase().includes(term)
    );
  });

  constructor(
    private readonly router: Router,
    private readonly companyService: CompanyService,
    private readonly fb: FormBuilder
  ) {
    this.companyForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.maxLength(100)]],
      shortName: ['', [Validators.maxLength(50)]],
      companyType: ['', [Validators.maxLength(50)]],
      GSTno: ['', [Validators.maxLength(20)]],
      email: ['', [Validators.email, Validators.maxLength(50)]],
      website: ['', [Validators.maxLength(50)]],
      Address: ['', [Validators.maxLength(200)]],
      postalcode: [null, [Validators.pattern('^[0-9]*$')]],
    });
  }

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.companyService.getAll().subscribe({
      next: (data: CompanyRow[]) => {
        this.rows.set(data || []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        console.error('Failed to load companies:', err);
        this.errorMessage.set('Could not fetch company records.');
        this.rows.set([]);
        this.isLoading.set(false);
      },
    });
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  addCompany(): void {
    this.formMode.set('add');
    this.editingCompanyId.set(null);
    this.formErrorMessage.set('');
    this.companyForm.reset();
    this.isFormModalOpen.set(true);
  }

  editCompany(id: string): void {
    const target = this.rows().find((r) => (r.id ?? (r as any).ID) === id);
    if (!target) return;
    this.formMode.set('edit');
    this.editingCompanyId.set(id);
    this.formErrorMessage.set('');
    this.companyForm.patchValue({
      companyName: target.companyName,
      shortName: target.shortName,
      companyType: target.companyType,
      GSTno: target.GSTno,
      email: target.email,
      website: target.website,
      Address: target.Address,
      postalcode: target.postalcode,
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    this.isSaving.set(true);
    this.formErrorMessage.set('');
    const payload = this.companyForm.value;

    if (this.formMode() === 'add') {
      this.companyService.create(payload).subscribe({
        next: (newRecord) => {
          this.rows.update((prev) => [newRecord, ...prev]);
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          console.error('Error creating company:', err);
          this.formErrorMessage.set('Failed to create company.');
          this.isSaving.set(false);
        },
      });
    } else {
      const id = this.editingCompanyId();
      if (!id) return;
      this.companyService.update(id, payload).subscribe({
        next: (updatedRecord) => {
          this.rows.update((prev) =>
            prev.map((r) => ((r.id ?? (r as any).ID) === id ? updatedRecord : r))
          );
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          console.error('Error updating company:', err);
          this.formErrorMessage.set('Failed to update company.');
          this.isSaving.set(false);
        },
      });
    }
  }

  deleteCompany(id: string): void {
    const target = this.rows().find((r) => (r.id ?? (r as any).ID) === id);
    if (!target) return;
    this.companyToDeleteId.set(id);
    this.companyToDeleteName.set(target.companyName || 'Unknown Company');
    this.isDeleteModalOpen.set(true);
  }

  cancelDelete(): void {
    this.isDeleteModalOpen.set(false);
    this.companyToDeleteId.set(null);
  }

  confirmDelete(): void {
    const id = this.companyToDeleteId();
    if (!id) return;
    this.isDeleting.set(true);
    this.companyService.delete(id).subscribe({
      next: () => {
        this.rows.update((prev) => prev.filter((r) => (r.id ?? (r as any).ID) !== id));
        this.isDeleting.set(false);
        this.cancelDelete();
      },
      error: (err) => {
        console.error('Error deleting company:', err);
        alert('Failed to delete company. Please try again.');
        this.isDeleting.set(false);
        this.cancelDelete();
      },
    });
  }
}
