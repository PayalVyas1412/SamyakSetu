import { HttpInterceptorFn } from '@angular/common/http';
import { AuthService } from '../Services/auth-service';
import { inject } from '@angular/core';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token=inject(AuthService).getToken();
  if(token){
    req=req.clone({setHeaders:{Authorization:`Bearer ${token}`}})
  }
  return next(req);
};
