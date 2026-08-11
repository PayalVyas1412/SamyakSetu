import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateBarcodeRequest,
  BarcodeRow,
  UpdateBarcodeRequest,
} from '../interfaces/barcode.interface';

@Injectable({
  providedIn: 'root',
})
export class BarcodeService {
  private readonly apiUrl = `${environment.apiUrl}/barcodes`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<BarcodeRow[]> {
    return this.http.get<BarcodeRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string): Observable<BarcodeRow> {
    return this.http.get<BarcodeRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateBarcodeRequest): Observable<BarcodeRow> {
    return this.http.post<BarcodeRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string, payload: UpdateBarcodeRequest): Observable<BarcodeRow> {
    return this.http.put<BarcodeRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
