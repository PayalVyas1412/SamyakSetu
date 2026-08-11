import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import {
  ColDef,
  ICellRendererParams,
  ValueFormatterParams,
} from 'ag-grid-community';
import {
  CreateReturnPacketRequest,
  ReturnPacketRow,
  UpdateReturnPacketRequest,
} from '../../interfaces/return-packet.interface';
import { ReturnPacketService } from '../../services/return-packet.service';
import { BarcodeService } from '../../../barcode-master/services/barcode.service';
import { BarcodeRow } from '../../../barcode-master/interfaces/barcode.interface';

@Component({
  selector: 'app-return-packet-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AgGridModule],
  templateUrl: './return-packet-list.html',
  styleUrl: './return-packet-list.scss',
})
export class ReturnPacketList implements OnInit {
  readonly rows = signal<ReturnPacketRow[]>([]);
  readonly masterBarcodes = signal<BarcodeRow[]>([]);
  readonly selectedFilterBarcodeId = signal('');
  readonly activeFilterBarcodeId = signal('');
  readonly barcodeSearchTerm = signal('');
  readonly isSearchToggleActive = signal(true);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly isDeleteModalOpen = signal(false);
  readonly packetToDeleteId = signal<string | null>(null);
  readonly packetToDeleteRef = signal('');
  readonly isDeleting = signal(false);

  readonly isFormModalOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly editingPacketId = signal<string | null>(null);
  readonly isSaving = signal(false);
  readonly formErrorMessage = signal('');

  readonly packetForm: FormGroup;
  readonly gridContext = { componentParent: this };
  readonly rowSelection = { mode: 'singleRow' as const };
  readonly pageSizeOptions = [10, 25, 50];

  readonly noRowsOverlay = `
    <div class="empty-state-overlay">
      <div class="empty-icon">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 28L18 16H46L52 28V48C52 50.2091 50.2091 52 48 52H16C13.7909 52 12 50.2091 12 48V28Z" stroke="#94A3B8" stroke-width="3" stroke-linejoin="round"/>
          <path d="M12 28H22L26 34H38L42 28H52" stroke="#94A3B8" stroke-width="3" stroke-linejoin="round"/>
          <line x1="32" y1="8" x2="32" y2="12" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
          <line x1="22" y1="11" x2="25" y2="14" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
          <line x1="42" y1="11" x2="39" y2="14" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </div>
      <h3>No Data Available</h3>
      <p>No return packet records found.</p>
    </div>
  `;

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
      flex: 1.2,
      minWidth: 120,
    },
    {
      headerName: 'Ref #',
      field: 'refNo',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'Packet #',
      field: 'packetNo',
      flex: 1.1,
      minWidth: 110,
    },
    {
      headerName: 'Issue Date',
      field: 'issueDate',
      flex: 1.2,
      minWidth: 120,
      valueFormatter: (params: ValueFormatterParams) => {
        if (!params.value) return '-';
        return params.value;
      },
    },
    {
      headerName: 'Carat',
      field: 'carat',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'Pcs',
      field: 'pcs',
      flex: 0.8,
      minWidth: 80,
    },
    {
      headerName: 'Stock Cc',
      field: 'stockCc',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'Stock Pcs',
      field: 'stockPcs',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'W',
      field: 'weight',
      flex: 0.8,
      minWidth: 80,
    },
    {
      headerName: 'M Type',
      field: 'mType',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'Return To',
      field: 'returnTo',
      flex: 1.2,
      minWidth: 120,
    },
    {
      headerName: 'Event',
      field: 'event',
      flex: 1,
      minWidth: 100,
    },
    {
      headerName: 'Asort',
      field: 'asort',
      flex: 1,
      minWidth: 100,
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
            params.context.componentParent.editPacket(params.data.id);
          }
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerText = 'Delete';
        deleteBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent && params.data) {
            params.context.componentParent.deletePacket(params.data.id);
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
    const filterId = this.activeFilterBarcodeId();
    if (!filterId) {
      return allRows;
    }
    const selectedMaster = this.masterBarcodes().find(
      (b) => b.id === filterId || b.barcode === filterId
    );
    const filterName = selectedMaster ? selectedMaster.barcode : filterId;
    return allRows.filter(
      (row) =>
        row.barcodeId === filterId ||
        row.barcode === filterId ||
        row.barcode === filterName
    );
  });

  constructor(
    private readonly packetService: ReturnPacketService,
    private readonly barcodeService: BarcodeService,
    private readonly fb: FormBuilder
  ) {
    this.packetForm = this.fb.group({
      barcode: ['', [Validators.required]],
      refNo: ['', [Validators.required]],
      packetNo: ['', [Validators.required]],
      issueDate: [
        new Date().toISOString().split('T')[0],
        [Validators.required],
      ],
      carat: [''],
      pcs: [0],
      stockCc: [0],
      stockPcs: [0],
      weight: [0],
      mType: [''],
      returnTo: [''],
      event: [''],
      asort: [''],
    });
  }

  ngOnInit(): void {
    this.loadPackets();
    this.loadAvailableBarcodes();
  }

  loadAvailableBarcodes(): void {
    this.barcodeService.getAll().subscribe({
      next: (barcodes) => {
        this.masterBarcodes.set(barcodes || []);
      },
      error: () => {
        this.masterBarcodes.set([]);
      },
    });
  }

  loadPackets(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.packetService.getAll().subscribe({
      next: (data) => {
        this.rows.set(data || []);
        this.isLoading.set(false);
      },
      error: (err: unknown) => {
        console.error('Failed to load return packets:', err);
        this.rows.set([]);
        this.isLoading.set(false);
      },
    });
  }

  onBarcodeFilterSelectChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedFilterBarcodeId.set(select.value);
  }

  applyBarcodeSearch(): void {
    this.activeFilterBarcodeId.set(this.selectedFilterBarcodeId());
  }

  openAddModal(): void {
    this.formMode.set('add');
    this.editingPacketId.set(null);
    this.formErrorMessage.set('');
    this.packetForm.reset({
      barcode: '',
      refNo: '',
      packetNo: '',
      issueDate: new Date().toISOString().split('T')[0],
      carat: '',
      pcs: 0,
      stockCc: 0,
      stockPcs: 0,
      weight: 0,
      mType: '',
      returnTo: '',
      event: '',
      asort: '',
    });
    this.isFormModalOpen.set(true);
  }

  editPacket(id: string): void {
    const row = this.rows().find((item) => item.id === id);
    if (!row) return;

    this.formMode.set('edit');
    this.editingPacketId.set(id);
    this.formErrorMessage.set('');

    const matchedBarcode = this.masterBarcodes().find(
      (b) =>
        b.id === row.barcodeId ||
        b.id === row.barcode ||
        b.barcode === row.barcode
    );
    const barcodeVal = matchedBarcode
      ? matchedBarcode.id
      : row.barcodeId || row.barcode || '';

    this.packetForm.patchValue({
      barcode: barcodeVal,
      refNo: row.refNo || '',
      packetNo: row.packetNo || '',
      issueDate: row.issueDate || new Date().toISOString().split('T')[0],
      carat: row.carat || '',
      pcs: row.pcs ?? 0,
      stockCc: row.stockCc ?? 0,
      stockPcs: row.stockPcs ?? 0,
      weight: row.weight ?? 0,
      mType: row.mType || '',
      returnTo: row.returnTo || '',
      event: row.event || '',
      asort: row.asort || '',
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

    const formVal = this.packetForm.value;

    if (this.formMode() === 'edit' && this.editingPacketId()) {
      const payload: UpdateReturnPacketRequest = {
        barcode: formVal.barcode.trim(),
        refNo: formVal.refNo.trim(),
        packetNo: formVal.packetNo.trim(),
        issueDate: formVal.issueDate,
        carat: formVal.carat ? formVal.carat.trim() : undefined,
        pcs: Number(formVal.pcs) || 0,
        stockCc: Number(formVal.stockCc) || 0,
        stockPcs: Number(formVal.stockPcs) || 0,
        weight: Number(formVal.weight) || 0,
        mType: formVal.mType ? formVal.mType.trim() : undefined,
        returnTo: formVal.returnTo ? formVal.returnTo.trim() : undefined,
        event: formVal.event ? formVal.event.trim() : undefined,
        asort: formVal.asort ? formVal.asort.trim() : undefined,
        CreatedBy: 'samyak_admin',
      };

      this.packetService.update(this.editingPacketId()!, payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadPackets();
        },
        error: (err: unknown) => {
          console.error('Failed to update return packet:', err);
          this.formErrorMessage.set(
            'Failed to update return packet. Please try again.'
          );
          this.isSaving.set(false);
        },
      });
    } else {
      const payload: CreateReturnPacketRequest = {
        barcode: formVal.barcode.trim(),
        refNo: formVal.refNo.trim(),
        packetNo: formVal.packetNo.trim(),
        issueDate: formVal.issueDate,
        carat: formVal.carat ? formVal.carat.trim() : undefined,
        pcs: Number(formVal.pcs) || 0,
        stockCc: Number(formVal.stockCc) || 0,
        stockPcs: Number(formVal.stockPcs) || 0,
        weight: Number(formVal.weight) || 0,
        mType: formVal.mType ? formVal.mType.trim() : undefined,
        returnTo: formVal.returnTo ? formVal.returnTo.trim() : undefined,
        event: formVal.event ? formVal.event.trim() : undefined,
        asort: formVal.asort ? formVal.asort.trim() : undefined,
        CreatedBy: 'samyak_admin',
      };

      this.packetService.create(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeFormModal();
          this.loadPackets();
        },
        error: (err: unknown) => {
          console.error('Failed to create return packet:', err);
          this.formErrorMessage.set(
            'Failed to create return packet. Please try again.'
          );
          this.isSaving.set(false);
        },
      });
    }
  }

  deletePacket(id: string): void {
    const row = this.rows().find((item) => item.id === id);
    if (!row) return;
    this.packetToDeleteId.set(row.id);
    this.packetToDeleteRef.set(row.refNo || row.barcode || row.id);
    this.isDeleteModalOpen.set(true);
  }

  confirmDelete(): void {
    const id = this.packetToDeleteId();
    if (!id) return;

    this.isDeleting.set(true);
    this.packetService.delete(id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.closeDeleteModal();
        this.loadPackets();
      },
      error: (err: unknown) => {
        console.error('Failed to delete return packet:', err);
        this.isDeleting.set(false);
        this.closeDeleteModal();
      },
    });
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.packetToDeleteId.set(null);
    this.packetToDeleteRef.set('');
  }
}
