import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';


export interface Usuario {
  id_usuario: number;
  nombre: string;
  email: string;
  rol: 'lector' | 'coordinador' | 'admin';
  biografia?: string;
  avatar_url?: string;
  fecha_registro?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  readonly currentUser = signal<Usuario | null>(this.loadUserFromStorage());
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  register(data: { nombre: string; email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  login(data: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.currentUser.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private saveSession(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    localStorage.setItem('usuario', JSON.stringify(res.usuario));
    this.currentUser.set(res.usuario);
  }

  private loadUserFromStorage(): Usuario | null {
    const raw = localStorage.getItem('usuario');
    return raw ? JSON.parse(raw) : null;
  }

  getPerfil() {
    return this.http.get<Usuario>(`${this.apiUrl}/perfil`);
  }

  updatePerfil(data: {
    nombre: string;
    email: string;
    currentPassword?: string;
    password?: string;
    biografia: string;
    avatar_url: string;
  }) {
    return this.http.put<{ message: string; usuario: Usuario }>(
      `${this.apiUrl}/perfil`,
      data
    ).pipe(
      tap((res) => {
        localStorage.setItem('usuario', JSON.stringify(res.usuario));
        this.currentUser.set(res.usuario);
      })
    );
  }

  solicitarRecuperacion(email: string) {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/recuperar-password`,
      { email }
    );
  }

  restablecerPassword(token: string, password: string) {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/restablecer-password`,
      { token, password }
    );
  }

}