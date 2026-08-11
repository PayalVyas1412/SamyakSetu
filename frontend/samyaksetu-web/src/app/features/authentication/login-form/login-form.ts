import { Component} from '@angular/core';
import { FormBuilder, FormGroup,ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {AuthService} from '../../../core/Services/auth-service'
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule],
  templateUrl: './login-form.html',
  styleUrl: './login-form.scss',
})
export class LoginForm {
  loading = false;
  loginForm!: FormGroup;
  submitted = false;
  serverError    = '';


  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
      this.loginForm = this.fb.group({
      identifier: ['', { validators: [Validators.required] }],
      password: ['', { validators: [Validators.required]}],
      remember: [false]
    });
  }
  clearFeedback(): void {
  this.serverError = '';
}
  SignIn(){
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.submitted=false;
      return;
     }
     this.submitted=true;
     this.loading = true;
     this.serverError = '';
     const { identifier, password, remember } = this.loginForm.value;
      this.auth.authenticateUser(identifier,password,remember).subscribe({
      next:()=>{this.loading = false;this.router.navigate(['/home'])},
      error:(err)=>{
        this.loading = false;
        this.serverError = err.error?.detail || 'Login failed. Please try again.';
        
      }
    });
  }
}
