import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/Services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-form',
  imports: [FormsModule,ReactiveFormsModule],
  templateUrl: './register-form.html',
  styleUrl: './register-form.scss',
})
export class RegisterForm {
  signupForm!: FormGroup;
  submitted = false;
  serverError    = '';
  successMessage = '';
  loading        = false;
  @Output() registrationSucceeded = new EventEmitter<void>();
  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
     this.signupForm = this.fb.group({
      fullname:     ['', { validators: [Validators.required] }],
      username:     ['', { validators: [Validators.required] }],
      email:    ['', { validators: [Validators.required, Validators.email] }],
      password: ['', { validators: [Validators.required, Validators.minLength(6),Validators.maxLength(12)]}],
      mobileno: ['', { validators: [Validators.required, Validators.pattern('^[0-9]{10}$')] }]
    });
  }
  clearFeedback(): void {
  this.serverError = '';
  this.successMessage = '';
}
  SignUp(){
    this.serverError = '';
    this.successMessage = '';
     if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.submitted=false;
      return;
    }
    this.submitted=true;
    const {fullname,username, email, password,mobileno } = this.signupForm.value;
    this.loading     = true;
    
    this.auth.registerUser(username,fullname, email, password,mobileno).subscribe({
      next: () => {
        this.loading = false;
        console.log(username,fullname, email, password,mobileno);
        this.successMessage = 'Account created successfully. You can now log in.';
        setTimeout(() => {
        this.registrationSucceeded.emit();
      }, 1500);
      },
      error: (err) => {
         console.log(username,fullname, email, password,mobileno);
        this.serverError = err.error?.detail || 'Signup failed. Please try again.';
        this.loading = false;
      }
    });
   }
}
