import {Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private readonly tokenKey = 'token';
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  constructor(private http:HttpClient,private router: Router){}

  // ── Register new user ──────────────────────────────────
  registerUser(username:string,fullname: string, email: string, password: string,mobileno: string) {
    const body = JSON.stringify({ username, fullname, email, password,mobileno});
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/register`,
      body,
      { headers: this.headers }
    );
  }

  authenticateUser(identifier:string,password:string,remember: boolean,){
    return this.http.post<{access_token:string;token_type:string}>(`${this.apiUrl}/login`,{identifier,password},{ headers: this.headers },
    )
    .pipe(tap((response)=>{this.storeToken(response.access_token, remember);
    }),
  );
  }

  logout() { 
    localStorage.removeItem(this.tokenKey); 
    sessionStorage.removeItem(this.tokenKey);
    this.router.navigate(['/login'])
  }
   getToken(): string | null {
    return (
      localStorage.getItem(this.tokenKey) ??
      sessionStorage.getItem(this.tokenKey)
    );
  }
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  private storeToken(token: string, remember: boolean): void {
    localStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.tokenKey);

    if (remember) {
      localStorage.setItem(this.tokenKey, token);
      return;
    }

    sessionStorage.setItem(this.tokenKey, token);
  }
}
