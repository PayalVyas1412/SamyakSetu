export interface IssuePacketRow {
  id: string;
  processID?: string;
  processName?: string;
  process?: string;
  employeeID?: string;
  employeeName?: string;
  employee?: string;
  barcodeID?: string;
  barcode?: string;
  ref?: string;
  packet?: string;
  shape?: string;
  color?: string;
  clarity?: string;
  issueDate?: string;
  carat?: string;
  pcs?: string;
  stockCts?: string;
  stockPcs?: string;
  lastEmployee?: string;
  Event?: string;
  Bkg?: number;
  pp?: number;
  Assort?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  ModifiedDate?: string;
}

export interface CreateIssuePacketRequest {
  processID?: string;
  employeeID?: string;
  barcodeID?: string;
  ref: string;
  packet: string;
  shape?: string;
  color?: string;
  clarity?: string;
  issueDate?: string;
  carat?: string;
  pcs?: string;
  stockCts?: string;
  stockPcs?: string;
  lastEmployee?: string;
  Event?: string;
  Bkg?: number;
  pp?: number;
  Assort?: string;
  CreatedBy?: string;
}

export interface UpdateIssuePacketRequest {
  processID?: string;
  employeeID?: string;
  barcodeID?: string;
  ref?: string;
  packet?: string;
  shape?: string;
  color?: string;
  clarity?: string;
  issueDate?: string;
  carat?: string;
  pcs?: string;
  stockCts?: string;
  stockPcs?: string;
  lastEmployee?: string;
  Event?: string;
  Bkg?: number;
  pp?: number;
  Assort?: string;
  CreatedBy?: string;
}
