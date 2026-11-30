import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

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

@Injectable({
  providedIn: 'root'
})
export class ClubesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/clubes';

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

  unirseClub(id: number) {
    return this.http.post<{ message: string; estado: string }>(`${this.apiUrl}/${id}/unirse`, {});
  }

  salirClub(id: number) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}/salir`);
  }
}