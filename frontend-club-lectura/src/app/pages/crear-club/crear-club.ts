import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClubesService } from '../../services/clubes';
import { LibroGoogle, LibrosService } from '../../services/libros';

@Component({
  selector: 'app-crear-club',
  imports: [ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './crear-club.html',
  styleUrl: './crear-club.scss'
})
export class CrearClub {
  private readonly fb = inject(FormBuilder);
  private readonly clubesService = inject(ClubesService);
  private readonly librosService = inject(LibrosService);
  private readonly router = inject(Router);

  readonly generos = [
    'Fantasía',
    'Novela Histórica',
    'Thriller',
    'Ciencia Ficción',
    'Ensayo',
    'Romance',
    'Terror'
  ];

  readonly queryLibro = signal('');
  readonly autorLibro = signal('');
  readonly idiomaLibro = signal('es');
  readonly resultadosLibros = signal<LibroGoogle[]>([]);
  readonly buscandoLibros = signal(false);
  readonly sinResultados = signal(false);
  readonly libroSeleccionado = signal<LibroGoogle | null>(null);


  // Estado del envío
  readonly enviando = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    genero: ['', [Validators.required]],
    privacidad: ['publico' as 'publico' | 'privado', [Validators.required]],
    descripcion: [''],
    normas: [''],
    google_books_id: [''],
    libro_titulo: ['', [Validators.required]],
    libro_autor: [''],
    libro_portada: [''],
    libro_sinopsis: ['']
  });

  buscarLibros() {
    const q = this.queryLibro().trim();
    const autor = this.autorLibro().trim();

    if (q.length < 2 && autor.length < 2) return;

    this.buscandoLibros.set(true);
    this.sinResultados.set(false);

    this.librosService
      .buscar({
        q: q || undefined,
        autor: autor || undefined,
        idioma: this.idiomaLibro()
      })
      .subscribe({
        next: (libros) => {
          this.resultadosLibros.set(libros);
          this.sinResultados.set(libros.length === 0);
          this.buscandoLibros.set(false);
        },
        error: () => {
          this.buscandoLibros.set(false);
        }
      });
  }

  seleccionarLibro(libro: LibroGoogle) {
    this.libroSeleccionado.set(libro);
    this.resultadosLibros.set([]);
    this.queryLibro.set('');

    this.form.patchValue({
      google_books_id: libro.google_books_id,
      libro_titulo: libro.libro_titulo,
      libro_autor: libro.libro_autor,
      libro_portada: libro.libro_portada || '',
      libro_sinopsis: libro.libro_sinopsis
    });
  }

  quitarLibro() {
    this.libroSeleccionado.set(null);
    this.form.patchValue({
      google_books_id: '',
      libro_titulo: '',
      libro_autor: '',
      libro_portada: '',
      libro_sinopsis: ''
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.enviando.set(true);
    this.errorMsg.set(null);

    this.clubesService.createClub(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/clubes']),
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'Error al crear el club');
        this.enviando.set(false);
      }
    });
  }
}