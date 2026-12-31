import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { authGuard } from './guards/auth.guard';
import { AdminComponent } from './pages/admin/admin';
import { ClubDetalle } from './pages/club-detalle/club-detalle';
import { Clubes } from './pages/clubes/clubes';
import { CrearClub } from './pages/crear-club/crear-club';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { MisClubes } from './pages/mis-clubes/mis-clubes';
import { Registro } from './pages/registro/registro';
import { Perfil } from './pages/perfil/perfil';
import { RecuperarPassword } from './pages/recuperar-password/recuperar-password';
import { RestablecerPassword } from './pages/restablecer-password/restablecer-password';
import { PaginaInfo } from './pages/pagina-info/pagina-info';
import { DirectorioClubes } from './pages/directorio-clubes/directorio-clubes';
import { ForosGlobales } from './pages/foros-globales/foros-globales';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'clubes', component: Clubes },
  { path: 'directorio', component: DirectorioClubes },
  { path: 'crear-club', component: CrearClub, canActivate: [authGuard] },
  { path: 'clubes/:id', component: ClubDetalle },
  { path: 'mis-clubes', component: MisClubes, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'recuperar-password', component: RecuperarPassword },
  { path: 'restablecer-password/:token', component: RestablecerPassword },
  { path: 'perfil', component: Perfil, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: 'info/privacidad', component: PaginaInfo, data: { slug: 'privacidad' } },
  { path: 'info/aviso-legal', component: PaginaInfo, data: { slug: 'aviso-legal' } },
  { path: 'info/terminos', component: PaginaInfo, data: { slug: 'terminos' } },
  { path: 'info/accesibilidad', component: PaginaInfo, data: { slug: 'accesibilidad' } },
  { path: 'info/normas', component: PaginaInfo, data: { slug: 'normas' } },
  { path: 'info/faq', component: PaginaInfo, data: { slug: 'faq' } },
  { path: 'foros', component: ForosGlobales },


  { path: '**', redirectTo: '' }
];
