import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';

export interface LibroGoogle {
  google_books_id: string;
  libro_titulo: string;
  libro_autor: string;
  libro_portada: string | null;
  libro_sinopsis: string;
  anio_publicacion: string | null;
  editorial: string | null;
  paginas: number | null;
  idioma: string | null;
  categorias: string[];
}

export interface FiltrosLibro {
  q?: string;
  titulo?: string;
  autor?: string;
  isbn?: string;
  idioma?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LibrosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/libros`;

  buscar(filtros: FiltrosLibro) {
    let params = new HttpParams();

    if (filtros.q?.trim()) params = params.set('q', filtros.q.trim());
    if (filtros.titulo?.trim()) params = params.set('titulo', filtros.titulo.trim());
    if (filtros.autor?.trim()) params = params.set('autor', filtros.autor.trim());
    if (filtros.isbn?.trim()) params = params.set('isbn', filtros.isbn.trim());
    if (filtros.idioma) params = params.set('idioma', filtros.idioma);

    return this.http.get<LibroGoogle[]>(`${this.apiUrl}/buscar`, { params });
  }
}
