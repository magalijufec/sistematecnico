import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  AuthService
} from '../services/auth.service';

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);

  const router = inject(Router);

  if (authService.estaLogueado()) {
    return true;
  }

  const habiaToken = authService.obtenerToken() !== null;

  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  localStorage.removeItem('rol');
  localStorage.removeItem('usuarioId');

  return router.createUrlTree(['/login'], {
    queryParams: habiaToken
      ? { sesionExpirada: true }
      : undefined
  });

};