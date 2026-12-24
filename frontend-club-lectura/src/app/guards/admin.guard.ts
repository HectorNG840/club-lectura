import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth'; // ajusta la ruta si es necesario

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.currentUser();

  if (!authService.getToken() || !user) {
    return router.createUrlTree(['/login']);
  }

  if (user.rol === 'admin') {
    return true;
  }

  return router.createUrlTree(['/']);
};
