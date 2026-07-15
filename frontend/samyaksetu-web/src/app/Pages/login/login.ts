import { Component } from '@angular/core';
import { FormsModule,FormBuilder,FormGroup,ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import {AuthService} from '../../Services/auth-service'
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [FormsModule,ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})

export class Login {
  isSignup       = false;
  showLoginPass  = false;
  showSignupPass = false;
  loading        = false;
  serverError    = '';
  successMessage = '';
  loginForm!: FormGroup;
  signupForm!: FormGroup;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
      this.loginForm = this.fb.group({
      email:    ['', { validators: [Validators.required, Validators.email]}],
      password: ['', { validators: [Validators.required]}],
      remember: [false]
    });

    this.signupForm = this.fb.group({
      fullname:     ['', { validators: [Validators.required] }],
      email:    ['', { validators: [Validators.required, Validators.email] }],
      password: ['', { validators: [Validators.required, Validators.minLength(6)] }],
      mobileno: ['', { validators: [Validators.required, Validators.pattern('^[0-9]{10}$')] }]
    });
  }

  f(form: 'loginForm' | 'signupForm', field: string): boolean {
    const ctrl: AbstractControl | null = this[form].get(field);
    return !!(ctrl && ctrl.invalid && ctrl.touched);
  }
  switchToLogin() {
      const signupBox = document.getElementById("signupBox") as HTMLInputElement;
      signupBox.style.display='none'
      const loginBox = document.getElementById("loginBox") as HTMLInputElement;
      loginBox.style.display='block'
      const panelLoginContent = document.getElementById("panelLoginContent") as HTMLInputElement;
      panelLoginContent.style.display='block'
      const panelSignupContent = document.getElementById("panelSignupContent") as HTMLInputElement;
      panelSignupContent.style.display='none'
      const authWrapper = document.getElementById("authWrapper") as HTMLInputElement;
      authWrapper.classList.remove('signup-mode');

    }
    switchToSignup() {
      const loginBox = document.getElementById("loginBox") as HTMLInputElement;
      loginBox.style.display='none'
      const signupBox = document.getElementById("signupBox") as HTMLInputElement;
      signupBox.style.display='block'
      const panelLoginContent = document.getElementById("panelLoginContent") as HTMLInputElement;
      panelLoginContent.style.display='none'
      const panelSignupContent = document.getElementById("panelSignupContent") as HTMLInputElement;
      panelSignupContent.style.display='block'
      const authWrapper = document.getElementById("authWrapper") as HTMLInputElement;
      authWrapper.classList.add('signup-mode');
    
    }
    switchMode() {
    this.isSignup      = !this.isSignup;
    this.serverError   = '';
    this.successMessage = '';
    this.showLoginPass  = false;
    this.showSignupPass = false;
    this.loginForm.reset();
    this.signupForm.reset();
  }
  SignIn(){
     if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
     }
     
     this.loading = true;
     this.serverError  = '';
     const { email, password } = this.loginForm.value; 
      this.auth.AutheticateUser(email,password).subscribe({
      next:()=>{this.loading = false;this.router.navigate(['/dashboard'])},
      error:(err)=>{
        this.serverError = err.error?.detail || 'Login failed. Please try again.';
        this.loading=false;
        
      }
    });
   }
   SignUp(){
     if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    const { fullname, email, password,mobileno } = this.signupForm.value;
    this.loading     = true;
    this.serverError = '';
    this.auth.registerUser(fullname, email, password,mobileno).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Account created! Redirecting to login...';
        setTimeout(() => this.switchMode(), 1500);
      },
      error: (err) => {
        this.serverError = err.error?.detail || 'Signup failed. Please try again.';
        this.loading = false;
      }
    });
   }
}
