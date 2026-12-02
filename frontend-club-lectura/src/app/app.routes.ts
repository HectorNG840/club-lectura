import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Clubes } from './pages/clubes/clubes';
import { CrearClub } from './pages/crear-club/crear-club';
import { ClubDetalle } from './pages/club-detalle/club-detalle';
import { authGuard } from './guards/auth.guard';
import { MisClubes } from './pages/mis-clubes/mis-clubes';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'clubes', component: Clubes },
  { path: 'crear-club', component: CrearClub, canActivate: [authGuard] },
  { path: 'clubes/:id', component: ClubDetalle },
  { path: 'mis-clubes', component: MisClubes, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: '**', redirectTo: '' }
];