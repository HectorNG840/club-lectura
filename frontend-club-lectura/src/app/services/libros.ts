import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface LibroGoogle {
  google_books_id: string;
  libro_titulo: string;
  libro_autor: string;
  libro_portada: string | null;
  libro_sinopsis: string;
}

@Injectable({
  providedIn: 'root'
})
export class LibrosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/libros';

  buscar(query: string) {
    const params = new HttpParams().set('q', query);
    return this.http.get<LibroGoogle[]>(`${this.apiUrl}/buscar`, { params });
  }
}