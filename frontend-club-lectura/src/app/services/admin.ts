import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface MetricasAdmin {
  totalUsuarios: number;
  totalClubes: number;
  totalMensajes: number;
}

export interface UsuarioAdmin {
  id_usuario: number;
  nombre: string;
  email: string;
  rol: 'lector' | 'coordinador' | 'admin';
  activo: number | boolean;
  fecha_registro: string;
}

export interface ClubAdmin {
  id_club: number;
  nombre: string;
  genero: string;
  privacidad: 'publico' | 'privado';
  estado: 'activo' | 'suspendido';
  fecha_creacion: string;
  creador_nombre?: string;
  total_miembros: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin`;

  getMetricas(): Observable<MetricasAdmin> {
    return this.http.get<MetricasAdmin>(`${this.apiUrl}/metricas`);
  }

  getUsuarios(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>(`${this.apiUrl}/usuarios`);
  }

  cambiarRol(idUsuario: number, rol: 'lector' | 'coordinador' | 'admin'): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/usuarios/${idUsuario}/rol`, { rol });
  }

  cambiarEstado(idUsuario: number, activo: boolean): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/usuarios/${idUsuario}/estado`, { activo });
  }

  eliminarUsuario(idUsuario: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/usuarios/${idUsuario}`);
  }

  eliminarClub(idClub: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/clubes/${idClub}`);
  }

  getClubes() {
    return this.http.get<ClubAdmin[]>(`${this.apiUrl}/clubes`);
  }

  cambiarEstadoClub(idClub: number, estado: 'activo' | 'suspendido') {
    return this.http.put<{ message: string; estado: string }>(
      `${this.apiUrl}/clubes/${idClub}/estado`,
      { estado }
    );
  }


}
