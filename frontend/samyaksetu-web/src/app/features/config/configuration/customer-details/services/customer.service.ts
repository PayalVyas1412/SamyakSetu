import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateCustomerRequest,
  CustomerRow,
  UpdateCustomerRequest,
} from '../interfaces/customer.interface';

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private readonly apiUrl = `${environment.apiUrl}/customers`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<CustomerRow[]> {
    return this.http.get<CustomerRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string): Observable<CustomerRow> {
    return this.http.get<CustomerRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateCustomerRequest): Observable<CustomerRow> {
    return this.http.post<CustomerRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string, payload: UpdateCustomerRequest): Observable<CustomerRow> {
    return this.http.put<CustomerRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
