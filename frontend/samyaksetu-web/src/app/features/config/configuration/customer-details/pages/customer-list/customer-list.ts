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
  CustomerRow,
  CreateCustomerRequest,
  UpdateCustomerRequest,
} from '../../interfaces/customer.interface';
import { CustomerService } from '../../services/customer.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-customer-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
})
export class CustomerList implements OnInit {
  readonly rows = signal<CustomerRow[]>([]);
  readonly searchTerm = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly isDeleteModalOpen = signal(false);
  readonly customerToDeleteId = signal<string | null>(null);
  readonly customerToDeleteName = signal('');
  readonly isDeleting = signal(false);

  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingCustomerId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');

  readonly customerForm: FormGroup;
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
      headerName: 'Customer Name',
      field: 'customerName',
      flex: 1.5,
      minWidth: 150,
    },
    {
      headerName: 'Company Name',
      field: 'companyName',
      flex: 1.5,
      minWidth: 160,
    },
    {
      headerName: 'Contact No',
      field: 'contactno',
      flex: 1.2,
      minWidth: 130,
    },
    {
      headerName: 'Email',
      field: 'email',
      flex: 1.5,
      minWidth: 170,
    },
    {
      headerName: 'GST No',
      field: 'GSTno',
      flex: 1.3,
      minWidth: 140,
    },
    {
      headerName: 'City',
      field: 'city',
      flex: 1,
      minWidth: 110,
    },
    {
      headerName: 'Created Date',
      field: 'CreatedDate',
      flex: 1.2,
      minWidth: 130,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        return new Date(params.value).toLocaleDateString();
      },
    },
    {
      headerName: 'Actions',
      field: 'id',
      flex: 1.2,
      minWidth: 140,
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
            params.context.componentParent.editCustomer(params.data.id);
          }
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerText = 'Delete';
        deleteBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent && params.data) {
            params.context.componentParent.deleteCustomer(params.data.id);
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
        (row.customerName && row.customerName.toLowerCase().includes(term)) ||
        (row.companyName && row.companyName.toLowerCase().includes(term)) ||
        (row.contactno && row.contactno.toLowerCase().includes(term)) ||
        (row.email && row.email.toLowerCase().includes(term)) ||
        (row.GSTno && row.GSTno.toLowerCase().includes(term)) ||
        (row.city && row.city.toLowerCase().includes(term))
      );
    });
  });

  constructor(
    private readonly customerService: CustomerService,
    private readonly fb: FormBuilder
  ) {
    this.customerForm = this.fb.group({
      customerName: ['', [Validators.required, Validators.minLength(2)]],
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      contactno: ['', [Validators.required, Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.email]],
      GSTno: [''],
      Adresss: [''],
      city: [''],
      postalCode: [''],
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.customerService.getAll().subscribe({
      next: (data: CustomerRow[]) => {
        this.rows.set(data || []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        console.error('Failed to load customer records:', err);
        this.errorMessage.set('Could not fetch customer records.');
        this.rows.set([]);
        this.isLoading.set(false);
      },
    });
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  addCustomer(): void {
    this.openAddModal();
  }

  editCustomer(id: string): void {
    this.openEditModal(id);
  }

  openAddModal(): void {
    this.formMode.set('add');
    this.editingCustomerId.set(null);
    this.formErrorMessage.set('');
    this.customerForm.reset({
      customerName: '',
      companyName: '',
      contactno: '',
      email: '',
      GSTno: '',
      Adresss: '',
      city: '',
      postalCode: '',
    });
    this.isFormModalOpen.set(true);
  }

  openEditModal(id: string): void {
    const row = this.rows().find((r) => r.id === id);
    if (!row) return;
    this.formMode.set('edit');
    this.editingCustomerId.set(id);
    this.formErrorMessage.set('');
    this.customerForm.reset({
      customerName: row.customerName || '',
      companyName: row.companyName || '',
      contactno: row.contactno || '',
      email: row.email || '',
      GSTno: row.GSTno || '',
      Adresss: row.Adresss || '',
      city: row.city || '',
      postalCode: row.postalCode || '',
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    if (this.isSaving()) return;
    this.isFormModalOpen.set(false);
    this.formErrorMessage.set('');
  }

  saveCustomer(): void {
    this.customerForm.markAllAsTouched();
    if (this.customerForm.invalid) {
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set('');
    const formVal = this.customerForm.value;

    if (this.formMode() === 'edit' && this.editingCustomerId()) {
      const payload: UpdateCustomerRequest = {
        customerName: formVal.customerName.trim(),
        companyName: formVal.companyName.trim(),
        contactno: formVal.contactno.trim(),
        email: formVal.email.trim(),
        GSTno: formVal.GSTno ? formVal.GSTno.trim() : undefined,
        Adresss: formVal.Adresss ? formVal.Adresss.trim() : undefined,
        city: formVal.city ? formVal.city.trim() : undefined,
        postalCode: formVal.postalCode ? formVal.postalCode.trim() : undefined,
        CreatedBy: 'samyak_admin',
      };

      this.customerService.update(this.editingCustomerId()!, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadCustomers();
        },
        error: (err: unknown) => {
          console.error('Failed to update customer:', err);
          this.formErrorMessage.set('Failed to update customer. Please try again.');
          this.isSaving.set(false);
        },
      });
    } else {
      const payload: CreateCustomerRequest = {
        customerName: formVal.customerName.trim(),
        companyName: formVal.companyName.trim(),
        contactno: formVal.contactno.trim(),
        email: formVal.email.trim(),
        GSTno: formVal.GSTno ? formVal.GSTno.trim() : undefined,
        Adresss: formVal.Adresss ? formVal.Adresss.trim() : undefined,
        city: formVal.city ? formVal.city.trim() : undefined,
        postalCode: formVal.postalCode ? formVal.postalCode.trim() : undefined,
        CreatedBy: 'samyak_admin',
      };

      this.customerService.create(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadCustomers();
        },
        error: (err: unknown) => {
          console.error('Failed to create customer:', err);
          this.formErrorMessage.set('Failed to create customer. Please try again.');
          this.isSaving.set(false);
        },
      });
    }
  }

  deleteCustomer(id: string): void {
    const row = this.rows().find((r) => r.id === id);
    this.customerToDeleteId.set(id);
    this.customerToDeleteName.set(
      row ? `${row.customerName} (${row.companyName})` : 'this customer'
    );
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    if (this.isDeleting()) return;
    this.isDeleteModalOpen.set(false);
    this.customerToDeleteId.set(null);
    this.customerToDeleteName.set('');
  }

  confirmDeleteCustomer(): void {
    const id = this.customerToDeleteId();
    if (!id) return;
    this.isDeleting.set(true);
    this.customerService.delete(id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.closeDeleteModal();
        this.loadCustomers();
      },
      error: (err: unknown) => {
        console.error('Failed to delete customer:', err);
        this.isDeleting.set(false);
        alert('Failed to delete customer. Please try again.');
      },
    });
  }
}
