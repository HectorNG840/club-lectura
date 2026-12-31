import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface MensajeGlobal {
  id_mensaje: number;
  id_usuario: number;
  sala: string;
  titulo?: string | null;
  contenido: string;
  fecha_creacion: string;
  autor_nombre: string;
  autor_avatar?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ForosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}`;

  getMensajesGlobales(sala?: string) {
    const url = sala
      ? `${this.apiUrl}/foros-globales?sala=${encodeURIComponent(sala)}`
      : `${this.apiUrl}/foros-globales`;
    return this.http.get<MensajeGlobal[]>(url);
  }

  crearMensajeGlobal(payload: { sala: string; titulo?: string; contenido: string }) {
    return this.http.post<MensajeGlobal>(`${this.apiUrl}/foros-globales`, payload);
  }

  eliminarMensajeGlobal(id: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/foros-globales/${id}`);
  }
}
