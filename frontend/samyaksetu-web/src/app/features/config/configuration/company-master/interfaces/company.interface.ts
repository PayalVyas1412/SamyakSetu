export interface CompanyRow {
    id: string;
    companyName: string;
    shortName: string;
    companyType: string;
    GSTno: string;
    email: string;
    website: string;
    Address: string;
    postalcode: number;
}

export interface CreateCompanyRequest {
    companyName: string;
    shortName?: string;
    companyType?: string;
    GSTno?: string;
    email?: string;
    website?: string;
    Address?: string;
    postalcode?: number;
}

export interface UpdateCompanyRequest {
    companyName?: string;
    shortName?: string;
    companyType?: string;
    GSTno?: string;
    email?: string;
    website?: string;
    Address?: string;
    postalcode?: number;
}
