import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateEmployeeRequest,
  EmployeeRow,
  UpdateEmployeeRequest,
} from '../interfaces/employee.interface';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private readonly apiUrl = `${environment.apiUrl}/employees`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<EmployeeRow[]> {
    return this.http.get<EmployeeRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string): Observable<EmployeeRow> {
    return this.http.get<EmployeeRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateEmployeeRequest): Observable<EmployeeRow> {
    return this.http.post<EmployeeRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string, payload: UpdateEmployeeRequest): Observable<EmployeeRow> {
    return this.http.put<EmployeeRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
