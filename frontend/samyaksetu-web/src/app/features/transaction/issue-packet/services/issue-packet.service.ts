import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import {
  CreateIssuePacketRequest,
  IssuePacketRow,
  UpdateIssuePacketRequest,
} from '../interfaces/issue-packet.interface';

@Injectable({
  providedIn: 'root',
})
export class IssuePacketService {
  private readonly apiUrl = `${environment.apiUrl}/issue-packets`;
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private readonly http: HttpClient) { }

  getAll(): Observable<IssuePacketRow[]> {
    return this.http.get<IssuePacketRow[]>(this.apiUrl, {
      headers: this.headers,
    });
  }

  getById(id: string): Observable<IssuePacketRow> {
    return this.http.get<IssuePacketRow>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }

  create(payload: CreateIssuePacketRequest): Observable<IssuePacketRow> {
    return this.http.post<IssuePacketRow>(this.apiUrl, payload, {
      headers: this.headers,
    });
  }

  update(id: string, payload: UpdateIssuePacketRequest): Observable<IssuePacketRow> {
    return this.http.put<IssuePacketRow>(`${this.apiUrl}/${id}`, payload, {
      headers: this.headers,
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.headers,
    });
  }
}
