import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CreateReturnPacketRequest,
  ReturnPacketRow,
  UpdateReturnPacketRequest,
} from '../interfaces/return-packet.interface';

@Injectable({
  providedIn: 'root',
})
export class ReturnPacketService {
  private readonly apiUrl = `${environment.apiUrl}/return-packets`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) { }

  getAll(): Observable<ReturnPacketRow[]> {
    return this.http.get<ReturnPacketRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string): Observable<ReturnPacketRow> {
    return this.http.get<ReturnPacketRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateReturnPacketRequest): Observable<ReturnPacketRow> {
    return this.http.post<ReturnPacketRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string, payload: UpdateReturnPacketRequest): Observable<ReturnPacketRow> {
    return this.http.put<ReturnPacketRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
