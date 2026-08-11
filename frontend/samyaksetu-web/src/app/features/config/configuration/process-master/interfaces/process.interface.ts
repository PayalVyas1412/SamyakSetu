export type ProcessStatus = 'Active' | 'Inactive';
/**
 * Represents a single Process Master record returned from the database.
 */

export interface ProcessRow {
    id: string | number;
    processName: string;
    rate: number;
    status: ProcessStatus;
    description?: string;
    createdBy?: string;
    createdDate?: string;
    modifiedDate?: string;
}
/**
 * Request payload contract for creating a new Process record.
 */
export interface CreateProcessRequest {
    processName: string;
    rate: number;
    status: ProcessStatus;
    description?: string;
    createdBy?: string;
}
/**
 * Request payload contract for updating an existing Process record.
 */
export interface UpdateProcessRequest {
    processName: string;
    rate: number;
    status: ProcessStatus;
    description?: string;
}
/**
 * Optional wrapper for backend message responses.
 */
export interface ProcessMessageResponse {
    message: string;
}
