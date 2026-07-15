import {Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  constructor(private http:HttpClient,private router: Router){}

  // ── Register new user ──────────────────────────────────
  registerUser(fullname: string, email: string, password: string,mobileno: string) {
    const body = JSON.stringify({ fullname, email, password,mobileno});
    console.log('Register payload:', body); 
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/register`,
      body,
      { headers: this.headers }
    );
  }

  AutheticateUser(email:string,password:string){
    return this.http.post<{access_token:string;token_type:string}>(`${this.apiUrl}/login`,{email,password})
    .pipe(tap(res=>localStorage.setItem('token',res.access_token)));
  }

  logout() { 
    localStorage.removeItem('token'); 
    this.router.navigate(['/login'])
  }
  getToken() { return localStorage.getItem('token'); }
  isLoggedIn() { return !!this.getToken(); }
}
