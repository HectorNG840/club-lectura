import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Club, ClubesService } from '../../services/clubes';

@Component({
  selector: 'app-clubes',
  imports: [RouterLink, FormsModule],
  templateUrl: './clubes.html',
  styleUrl: './clubes.scss'
})
export class Clubes implements OnInit {
  private readonly clubesService = inject(ClubesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly clubes = signal<Club[]>([]);
  readonly cargando = signal(true);
  readonly generoActivo = signal('');
  readonly busqueda = signal('');

  readonly generos = [
    'Fantasía',
    'Novela Histórica',
    'Thriller',
    'Ciencia Ficción',
    'Ensayo',
    'Romance',
    'Terror'
  ];

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.generoActivo.set(params['genero'] || '');
      this.busqueda.set(params['busqueda'] || '');
      this.cargarClubes();
    });
  }

  cargarClubes() {
    this.cargando.set(true);
    this.clubesService
      .getClubes({
        genero: this.generoActivo() || undefined,
        busqueda: this.busqueda().trim() || undefined
      })
      .subscribe({
        next: (data) => {
          this.clubes.set(data);
          this.cargando.set(false);
        },
        error: () => {
          this.cargando.set(false);
        }
      });
  }

  seleccionarGenero(genero: string) {
    const nuevoGenero = this.generoActivo() === genero ? '' : genero;
    this.actualizarUrl(nuevoGenero, this.busqueda());
  }

  onBuscar() {
    this.actualizarUrl(this.generoActivo(), this.busqueda().trim());
  }

  limpiarFiltros() {
    this.actualizarUrl('', '');
  }

  private actualizarUrl(genero: string, busqueda: string) {
    this.router.navigate(['/clubes'], {
      queryParams: {
        genero: genero || null,
        busqueda: busqueda || null
      }
    });
  }
}