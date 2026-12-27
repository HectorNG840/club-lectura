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
  es_importante?: number;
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

  getMensajes(idClub: number) {
    return this.http.get<MensajeForo[]>(`${this.apiUrl}/${idClub}/mensajes`);
  }

  createMensaje(idClub: number, contenido: string) {
    return this.http.post<MensajeForo>(`${this.apiUrl}/${idClub}/mensajes`, { contenido });
  }

  getMisClubes() {
    return this.http.get<Club[]>(`${this.apiUrl}/mis-clubes`);
  }
}