import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateProcessRequest,
  ProcessRow,
  UpdateProcessRequest,
} from '../interfaces/process.interface';

@Injectable({
  providedIn: 'root',
})
export class ProcessService {
  private readonly apiUrl = `${environment.apiUrl}/process`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) { }
  /**
  * Fetches all process records directly from the database API.
  */
  getAll(): Observable<ProcessRow[]> {
    return this.http.get<ProcessRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }
  /**
  * Fetches a single process record by ID.
  */
  getById(id: string | number): Observable<ProcessRow> {
    return this.http.get<ProcessRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
  /**
   * Creates a new process record in the database.
   */
  create(payload: CreateProcessRequest): Observable<ProcessRow> {
    return this.http.post<ProcessRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }
  /**
   * Updates an existing process record in the database.
   */
  update(id: string | number, payload: UpdateProcessRequest): Observable<ProcessRow> {
    return this.http.put<ProcessRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }
  /**
  * Deletes a process record by ID.
  */
  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
