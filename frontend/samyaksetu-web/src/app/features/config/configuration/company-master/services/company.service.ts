import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateCompanyRequest,
  CompanyRow,
  UpdateCompanyRequest,
} from '../interfaces/company.interface';

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
  private readonly apiUrl = `${environment.apiUrl}/company`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) { }

  getAll(): Observable<CompanyRow[]> {
    return this.http.get<CompanyRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string | number): Observable<CompanyRow> {
    return this.http.get<CompanyRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateCompanyRequest): Observable<CompanyRow> {
    return this.http.post<CompanyRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string | number, payload: UpdateCompanyRequest): Observable<CompanyRow> {
    return this.http.put<CompanyRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
