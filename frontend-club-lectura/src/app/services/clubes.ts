import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Club {
  id_club: number;
  nombre: string;
  descripcion: string | null;
  normas: string | null;
  genero: string;
  privacidad: 'publico' | 'privado';
  google_books_id: string | null;
  libro_titulo: string;
  libro_autor: string | null;
  libro_portada: string | null;
  libro_sinopsis: string | null;
  id_creador: number;
  creador_nombre: string;
  total_miembros: number;
  fecha_creacion: string;
  estado_membresia?: 'activo' | 'pendiente' | null;
}
export interface Hito {
  id_hito: number;
  titulo: string;
  descripcion: string;
  fecha_objetivo: string;
}

export interface MensajeForo {
  id_mensaje: number;
  autor: string;
  contenido: string;
  fecha: string;
  autor_avatar?: string | null;
  es_importante?: number;
}

export interface SolicitudClub {
  id_usuario: number;
  nombre: string;
  email: string;
  avatar_url?: string | null;
  fecha_union?: string;
}

export interface SalaForo {
  id_sala: number;
  id_club: number;
  nombre: string;
  descripcion?: string;
  es_spoilers: number;
  id_creador: number;
  fecha_creacion?: string;
  total_mensajes: number;
}

export interface MensajeForo {
  id_mensaje: number;
  id_sala?: number | null;
  id_usuario?: number;
  contenido: string;
  es_importante?: number;
  fecha: string;
  autor: string;
}
export interface MiembroClub {
  id_usuario: number;
  nombre: string;
  email: string;
  avatar_url?: string | null;
  es_creador: number;
}

@Injectable({
  providedIn: 'root'
})
export class ClubesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/clubes`;

  getClubes(filtros?: { genero?: string; busqueda?: string }) {
    let params = new HttpParams();
    if (filtros?.genero) params = params.set('genero', filtros.genero);
    if (filtros?.busqueda) params = params.set('busqueda', filtros.busqueda);

    return this.http.get<Club[]>(this.apiUrl, { params });
  }

  getClubById(id: number) {
    return this.http.get<Club>(`${this.apiUrl}/${id}`);
  }

  createClub(club: Partial<Club>) {
    return this.http.post<{ message: string; id_club: number }>(this.apiUrl, club);
  }

  updateClub(
    id: number,
    data: {
      nombre: string;
      genero: string;
      privacidad: 'publico' | 'privado';
      descripcion: string;
      normas: string;
    }
  ) {
    return this.http.put<Club>(`${this.apiUrl}/${id}`, data);
  }

  unirseClub(id: number) {
    return this.http.post<{ message: string; estado: string }>(`${this.apiUrl}/${id}/unirse`, {});
  }

  getSolicitudes(idClub: number) {
    return this.http.get<SolicitudClub[]>(`${this.apiUrl}/${idClub}/solicitudes`);
  }

  responderSolicitud(idClub: number, idUsuario: number, accion: 'aceptar' | 'rechazar') {
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${idClub}/solicitudes/${idUsuario}`,
      { accion }
    );
  }

  salirClub(id: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}/salir`);
  }

  deleteClub(id: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
  
  getHitos(idClub: number) {
    return this.http.get<Hito[]>(`${this.apiUrl}/${idClub}/hitos`);
  }

  createHito(idClub: number, hito: { titulo: string; descripcion: string; fecha_objetivo: string }) {
    return this.http.post<Hito>(`${this.apiUrl}/${idClub}/hitos`, hito);
  }

  updateHito(
    idClub: number,
    idHito: number,
    payload: { titulo: string; descripcion: string; fecha_objetivo: string }
  ) {
    return this.http.put<Hito>(`${this.apiUrl}/${idClub}/hitos/${idHito}`, payload);
  }

  deleteHito(idClub: number, idHito: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${idClub}/hitos/${idHito}`);
  }


  getSalas(idClub: number) {
    return this.http.get<SalaForo[]>(`${this.apiUrl}/${idClub}/salas`);
  }

  createSala(
    idClub: number,
    payload: { nombre: string; descripcion?: string; es_spoilers?: boolean }
  ) {
    return this.http.post<SalaForo>(`${this.apiUrl}/${idClub}/salas`, payload);
  }

  deleteSala(idClub: number, idSala: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${idClub}/salas/${idSala}`);
  }

  getMensajes(idClub: number, idSala?: number | null) {
    const query = idSala ? `?id_sala=${idSala}` : '';
    return this.http.get<MensajeForo[]>(`${this.apiUrl}/${idClub}/mensajes${query}`);
  }

  createMensaje(
    idClub: number,
    contenido: string,
    idSala?: number | null,
    esImportante = false
  ) {
    return this.http.post<MensajeForo>(`${this.apiUrl}/${idClub}/mensajes`, {
      contenido,
      id_sala: idSala ?? null,
      es_importante: esImportante ? 1 : 0
    });
  }

  deleteMensaje(idClub: number, idMensaje: number) {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${idClub}/mensajes/${idMensaje}`
    );
  }

  getMisClubes() {
    return this.http.get<Club[]>(`${this.apiUrl}/mis-clubes`);
  }

  getMiembros(idClub: number) {
    return this.http.get<MiembroClub[]>(`${this.apiUrl}/${idClub}/miembros`);
  }

  expulsarMiembro(idClub: number, idUsuario: number) {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${idClub}/miembros/${idUsuario}`
    );
  }
}