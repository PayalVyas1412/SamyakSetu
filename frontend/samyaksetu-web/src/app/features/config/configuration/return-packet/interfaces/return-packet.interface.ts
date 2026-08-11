export interface ReturnPacketRow {
  id: string;
  barcode: string;
  barcodeId?: string;
  refNo: string;
  packetNo: string;
  issueDate: string;
  carat: string;
  pcs: number;
  stockCc: number;
  stockPcs: number;
  weight: number;
  mType: string;
  returnTo: string;
  event: string;
  asort: string;
  CreatedBy?: string;
  CreatedDate?: string;
  ModifiedDate?: string;
}

export interface CreateReturnPacketRequest {
  barcode: string;
  barcodeId?: string;
  refNo: string;
  packetNo: string;
  issueDate: string;
  carat?: string;
  pcs?: number;
  stockCc?: number;
  stockPcs?: number;
  weight?: number;
  mType?: string;
  returnTo?: string;
  event?: string;
  asort?: string;
  CreatedBy?: string;
}

export interface UpdateReturnPacketRequest {
  barcode?: string;
  barcodeId?: string;
  refNo?: string;
  packetNo?: string;
  issueDate?: string;
  carat?: string;
  pcs?: number;
  stockCc?: number;
  stockPcs?: number;
  weight?: number;
  mType?: string;
  returnTo?: string;
  event?: string;
  asort?: string;
  CreatedBy?: string;
}
