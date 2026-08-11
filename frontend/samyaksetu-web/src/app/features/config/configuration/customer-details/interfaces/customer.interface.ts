export interface CustomerRow {
  id: string;
  customerName: string;
  companyName: string;
  contactno: string;
  email: string;
  GSTno?: string;
  Adresss?: string;
  city?: string;
  postalCode?: string;
  CreatedDate?: string;
  ModifiedDate?: string;
  CreatedBy?: string;
}

export interface CreateCustomerRequest {
  customerName: string;
  companyName: string;
  contactno: string;
  email: string;
  GSTno?: string;
  Adresss?: string;
  city?: string;
  postalCode?: string;
  CreatedBy?: string;
}

export interface UpdateCustomerRequest {
  customerName: string;
  companyName: string;
  contactno: string;
  email: string;
  GSTno?: string;
  Adresss?: string;
  city?: string;
  postalCode?: string;
  CreatedBy?: string;
}
