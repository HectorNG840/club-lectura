import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly busquedaHeader = signal('');

  buscarDesdeHeader() {
    const termino = this.busquedaHeader().trim();
    this.router.navigate(['/clubes'], {
      queryParams: termino ? { busqueda: termino } : {}
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}