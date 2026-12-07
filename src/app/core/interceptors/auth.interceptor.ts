import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';

import {
  catchError,
  throwError
} from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.obtenerToken();

  const esPeticionDeLogin =
    req.url.toLowerCase().includes('/auth/login');

  if (
    token &&
    !esPeticionDeLogin &&
    authService.tokenExpirado()
  ) {
    authService.logout(true);

    return throwError(
      () =>
        new Error(
          'La sesión expiró antes de realizar la operación.'
        )
    );
  }

  const requestAutenticada =
    token && !esPeticionDeLogin
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

  return next(requestAutenticada).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !esPeticionDeLogin) {
        authService.logout(true);
      }

      return throwError(() => error);
    })
  );
};