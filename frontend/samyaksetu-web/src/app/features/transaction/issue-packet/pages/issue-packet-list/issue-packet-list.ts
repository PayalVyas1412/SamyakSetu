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
  IssuePacketRow,
  CreateIssuePacketRequest,
  UpdateIssuePacketRequest,
} from '../../interfaces/issue-packet.interface';
import { IssuePacketService } from '../../services/issue-packet.service';
import { ProcessRow } from '../../../../config/configuration/process-master/interfaces/process.interface';
import { ProcessService } from '../../../../config/configuration/process-master/services/process.service';
import { EmployeeRow } from '../../../../config/configuration/employee-details/interfaces/employee.interface';
import { EmployeeService } from '../../../../config/configuration/employee-details/services/employee.service';
import { BarcodeRow } from '../../../../config/configuration/barcode-master/interfaces/barcode.interface';
import { BarcodeService } from '../../../../config/configuration/barcode-master/services/barcode.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-issue-packet-list',
  imports: [CommonModule, AgGridAngular, ReactiveFormsModule],
  templateUrl: './issue-packet-list.html',
  styleUrl: './issue-packet-list.scss',
})
export class IssuePacketList implements OnInit {
  readonly rows = signal<IssuePacketRow[]>([]);
  readonly masterProcesses = signal<ProcessRow[]>([]);
  readonly masterEmployees = signal<EmployeeRow[]>([]);
  readonly masterBarcodes = signal<BarcodeRow[]>([]);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly selectedFilterProcessId = signal('');
  readonly selectedFilterEmployeeId = signal('');
  readonly selectedFilterBarcodeId = signal('');
  readonly isFindEnabled = signal(true);

  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingPacketId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');

  readonly isDeleteModalOpen = signal(false);
  readonly packetToDeleteId = signal<string | null>(null);
  readonly packetToDeleteRef = signal('');
  readonly isDeleting = signal(false);

  readonly packetForm: FormGroup;
  readonly gridContext = { componentParent: this };
  readonly rowSelection = { mode: 'singleRow' as const };
  readonly pageSizeOptions = [10, 25, 50];

  readonly filteredRows = computed(() => {
    const list = this.rows();
    const procId = this.selectedFilterProcessId();
    const empId = this.selectedFilterEmployeeId();
    const bcId = this.selectedFilterBarcodeId();

    return list.filter((row) => {
      const matchProc = !procId || row.processID === procId;
      const matchEmp = !empId || row.employeeID === empId;
      const matchBc = !bcId || !this.isFindEnabled() || row.barcodeID === bcId;
      return matchProc && matchEmp && matchBc;
    });
  });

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
      flex: 1.1,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) =>
        params.data?.barcode || params.data?.barcodeID || '-',
    },
    {
      headerName: 'Process',
      field: 'processName',
      flex: 1.1,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) =>
        params.data?.processName || params.data?.process || params.data?.processID || '-',
    },
    {
      headerName: 'Employee',
      field: 'employeeName',
      flex: 1.2,
      minWidth: 130,
      valueFormatter: (params: ValueFormatterParams) =>
        params.data?.employeeName || params.data?.employee || params.data?.employeeID || '-',
    },
    {
      headerName: 'Ref #',
      field: 'ref',
      flex: 1,
      minWidth: 100,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Packet #',
      field: 'packet',
      flex: 1,
      minWidth: 100,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Shape',
      field: 'shape',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Color',
      field: 'color',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Clarity',
      field: 'clarity',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Issue Date',
      field: 'issueDate',
      flex: 1,
      minWidth: 110,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Carat',
      field: 'carat',
      flex: 0.8,
      minWidth: 80,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Pcs',
      field: 'pcs',
      flex: 0.8,
      minWidth: 70,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Stock Cts',
      field: 'stockCts',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Stock Pcs',
      field: 'stockPcs',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Last Emp',
      field: 'lastEmployee',
      flex: 1,
      minWidth: 100,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Event',
      field: 'Event',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Bkg',
      field: 'Bkg',
      flex: 0.8,
      minWidth: 70,
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== undefined && params.value !== null ? String(params.value) : '-',
    },
    {
      headerName: 'P.P.',
      field: 'pp',
      flex: 0.8,
      minWidth: 70,
      valueFormatter: (params: ValueFormatterParams) =>
        params.value !== undefined && params.value !== null ? String(params.value) : '-',
    },
    {
      headerName: 'Assort',
      field: 'Assort',
      flex: 0.9,
      minWidth: 90,
      valueFormatter: (params: ValueFormatterParams) => params.value || '-',
    },
    {
      headerName: 'Actions',
      field: 'actions',
      sortable: false,
      filter: false,
      flex: 1.1,
      minWidth: 120,
      cellRenderer: (params: ICellRendererParams) => {
        const container = document.createElement('div');
        container.className = 'action-buttons';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-edit';
        editBtn.title = 'Edit Issue Packet';
        editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>`;
        editBtn.addEventListener('click', () => {
          if (params.data?.id) {
            params.context.componentParent.editPacket(params.data.id);
          }
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.title = 'Delete Issue Packet';
        deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>`;
        deleteBtn.addEventListener('click', () => {
          if (params.data?.id) {
            params.context.componentParent.openDeleteModal(
              params.data.id,
              params.data.ref || params.data.packet || ''
            );
          }
        });

        container.appendChild(editBtn);
        container.appendChild(deleteBtn);
        return container;
      },
    },
  ];

  readonly noRowsOverlay = `<div style="text-align: center; padding: 30px; color: #64748b;">
    <div style="font-size: 36px; margin-bottom: 8px;">📦</div>
    <div style="font-size: 16px; font-weight: 600; color: #1e293b;">No Data Available</div>
    <div style="font-size: 13px;">No issue packet records found.</div>
  </div>`;

  constructor(
    private readonly issuePacketService: IssuePacketService,
    private readonly processService: ProcessService,
    private readonly employeeService: EmployeeService,
    private readonly barcodeService: BarcodeService,
    private readonly fb: FormBuilder
  ) {
    this.packetForm = this.fb.group({
      processID: ['', [Validators.required]],
      employeeID: ['', [Validators.required]],
      barcodeID: ['', [Validators.required]],
      ref: ['', [Validators.required]],
      packet: ['', [Validators.required]],
      shape: [''],
      color: [''],
      clarity: [''],
      issueDate: [''],
      carat: [''],
      pcs: [''],
      stockCts: [''],
      stockPcs: [''],
      lastEmployee: [''],
      Event: [''],
      Bkg: [0],
      pp: [0],
      Assort: [''],
    });
  }

  ngOnInit(): void {
    this.loadProcesses();
    this.loadEmployees();
    this.loadBarcodes();
    this.loadPackets();
  }

  loadProcesses(): void {
    this.processService.getAll().subscribe({
      next: (data: ProcessRow[]) => this.masterProcesses.set(data),
      error: (err: unknown) => console.error('Failed to load processes', err),
    });
  }

  loadEmployees(): void {
    this.employeeService.getAll().subscribe({
      next: (data: EmployeeRow[]) => this.masterEmployees.set(data),
      error: (err: unknown) => console.error('Failed to load employees', err),
    });
  }

  loadBarcodes(): void {
    this.barcodeService.getAll().subscribe({
      next: (data: BarcodeRow[]) => this.masterBarcodes.set(data),
      error: (err: unknown) => console.error('Failed to load barcodes', err),
    });
  }

  loadPackets(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.issuePacketService.getAll().subscribe({
      next: (data) => {
        this.rows.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load issue packets.');
        this.isLoading.set(false);
      },
    });
  }

  onProcessFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedFilterProcessId.set(target.value || '');
  }

  onEmployeeFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedFilterEmployeeId.set(target.value || '');
  }

  onBarcodeFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedFilterBarcodeId.set(target.value || '');
  }

  toggleFindEnabled(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.isFindEnabled.set(target.checked);
  }

  applySearch(): void {
    this.loadPackets();
  }

  openAddModal(): void {
    this.formMode.set('add');
    this.editingPacketId.set(null);
    this.formErrorMessage.set('');

    this.packetForm.reset();
    this.packetForm.patchValue({
      processID: '',
      employeeID: '',
      barcodeID: '',
      ref: '',
      packet: '',
      shape: '',
      color: '',
      clarity: '',
      issueDate: new Date().toISOString().split('T')[0],
      carat: '',
      pcs: '',
      stockCts: '',
      stockPcs: '',
      lastEmployee: '',
      Event: '',
      Bkg: 0,
      pp: 0,
      Assort: '',
    });

    this.isFormModalOpen.set(true);
  }

  editPacket(id: string): void {
    const target = this.rows().find((r) => r.id === id);
    if (!target) return;

    this.formMode.set('edit');
    this.editingPacketId.set(id);
    this.formErrorMessage.set('');

    this.packetForm.patchValue({
      processID: target.processID || '',
      employeeID: target.employeeID || '',
      barcodeID: target.barcodeID || '',
      ref: target.ref || '',
      packet: target.packet || '',
      shape: target.shape || '',
      color: target.color || '',
      clarity: target.clarity || '',
      issueDate: target.issueDate || '',
      carat: target.carat || '',
      pcs: target.pcs || '',
      stockCts: target.stockCts || '',
      stockPcs: target.stockPcs || '',
      lastEmployee: target.lastEmployee || '',
      Event: target.Event || '',
      Bkg: target.Bkg ?? 0,
      pp: target.pp ?? 0,
      Assort: target.Assort || '',
    });

    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingPacketId.set(null);
    this.formErrorMessage.set('');
  }

  savePacket(): void {
    if (this.packetForm.invalid) {
      this.packetForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set('');

    const val = this.packetForm.value;

    if (this.formMode() === 'add') {
      const payload: CreateIssuePacketRequest = {
        processID: val.processID || undefined,
        employeeID: val.employeeID || undefined,
        barcodeID: val.barcodeID || undefined,
        ref: val.ref,
        packet: val.packet,
        shape: val.shape || undefined,
        color: val.color || undefined,
        clarity: val.clarity || undefined,
        issueDate: val.issueDate || undefined,
        carat: val.carat || undefined,
        pcs: val.pcs || undefined,
        stockCts: val.stockCts || undefined,
        stockPcs: val.stockPcs || undefined,
        lastEmployee: val.lastEmployee || undefined,
        Event: val.Event || undefined,
        Bkg: val.Bkg ? Number(val.Bkg) : 0,
        pp: val.pp ? Number(val.pp) : 0,
        Assort: val.Assort || undefined,
        CreatedBy: 'ADMIN',
      };

      this.issuePacketService.create(payload).subscribe({
        next: (created) => {
          this.rows.update((list) => [created, ...list]);
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          this.isSaving.set(false);
          const msg =
            err?.error?.detail || 'Failed to create issue packet. Please try again.';
          this.formErrorMessage.set(msg);
        },
      });
    } else {
      const targetId = this.editingPacketId();
      if (!targetId) return;

      const payload: UpdateIssuePacketRequest = {
        processID: val.processID || undefined,
        employeeID: val.employeeID || undefined,
        barcodeID: val.barcodeID || undefined,
        ref: val.ref,
        packet: val.packet,
        shape: val.shape || undefined,
        color: val.color || undefined,
        clarity: val.clarity || undefined,
        issueDate: val.issueDate || undefined,
        carat: val.carat || undefined,
        pcs: val.pcs || undefined,
        stockCts: val.stockCts || undefined,
        stockPcs: val.stockPcs || undefined,
        lastEmployee: val.lastEmployee || undefined,
        Event: val.Event || undefined,
        Bkg: val.Bkg ? Number(val.Bkg) : 0,
        pp: val.pp ? Number(val.pp) : 0,
        Assort: val.Assort || undefined,
        CreatedBy: 'ADMIN',
      };

      this.issuePacketService.update(targetId, payload).subscribe({
        next: (updated) => {
          this.rows.update((list) =>
            list.map((r) => (r.id === targetId ? updated : r))
          );
          this.isSaving.set(false);
          this.closeFormModal();
        },
        error: (err) => {
          this.isSaving.set(false);
          const msg =
            err?.error?.detail || 'Failed to update issue packet. Please try again.';
          this.formErrorMessage.set(msg);
        },
      });
    }
  }

  openDeleteModal(id: string, refOrPacket: string): void {
    this.packetToDeleteId.set(id);
    this.packetToDeleteRef.set(refOrPacket);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.packetToDeleteId.set(null);
    this.packetToDeleteRef.set('');
  }

  confirmDelete(): void {
    const id = this.packetToDeleteId();
    if (!id) return;

    this.isDeleting.set(true);
    this.issuePacketService.delete(id).subscribe({
      next: () => {
        this.rows.update((list) => list.filter((r) => r.id !== id));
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
