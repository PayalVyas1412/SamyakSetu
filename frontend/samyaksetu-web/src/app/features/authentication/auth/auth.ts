import { Component } from '@angular/core';
import { LoginForm } from '../login-form/login-form';
import { RegisterForm } from '../register-form/register-form';
type AuthMode = 'login' | 'register';
type AnimationDirection = 'to-login' | 'to-register';


@Component({
  selector: 'app-auth',
  imports: [LoginForm, RegisterForm],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth {
  activeMode: AuthMode = 'login';
  animationDirection: AnimationDirection = 'to-login';
  isTransitioning = false;

  private readonly transitionDuration = 450;
  private transitionTimer?: ReturnType<typeof setTimeout>;

  showLogin(): void {
    this.activeMode = 'login';
  }

  showRegister(): void {
    this.activeMode = 'register';
  }

  // private changeMode(nextMode: AuthMode): void {
  //   if (this.activeMode === nextMode || this.isTransitioning) {
  //     return;
  //   }
  //    this.animationDirection =
  //     nextMode === 'register' ? 'to-register' : 'to-login';

  //   this.activeMode = nextMode;
  //   this.isTransitioning = true;

  //   this.transitionTimer = setTimeout(() => {
  //     this.isTransitioning = false;
  //   }, this.transitionDuration);
  // }

  // ngOnDestroy(): void {
  //   if (this.transitionTimer) {
  //     clearTimeout(this.transitionTimer);
  //   }
  // }
}
