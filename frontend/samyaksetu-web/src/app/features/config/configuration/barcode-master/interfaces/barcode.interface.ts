export interface BarcodeRow {
  id: string;
  barcode: string;
  createdDate?: string;
  ModifiedDate?: string;
  createdBy?: string;
}

export interface CreateBarcodeRequest {
  barcode: string;
  createdBy?: string;
}

export interface UpdateBarcodeRequest {
  barcode?: string;
  createdBy?: string;
}
