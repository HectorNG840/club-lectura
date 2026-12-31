import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClubesService } from '../../services/clubes';

interface ClubItem {
  id_club: number;
  nombre: string;
  genero: string;
  libro_titulo?: string;
  creador_nombre?: string;
  total_miembros: number;
}

@Component({
  selector: 'app-directorio-clubes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './directorio-clubes.html',
  styleUrl: './directorio-clubes.scss'
})
export class DirectorioClubes implements OnInit {
  private readonly clubesService = inject(ClubesService);

  readonly clubes = signal<ClubItem[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly generoActivo = signal('');

  readonly generos = computed(() => {
    const unicos = new Set(this.clubes().map((c) => c.genero).filter(Boolean));
    return Array.from(unicos).sort((a, b) => a.localeCompare(b));
  });

  readonly grupos = computed(() => {
    const term = this.busqueda().trim().toLowerCase();
    const generoFiltro = this.generoActivo();

    const filtrados = this.clubes().filter((club) => {
      const coincideGenero = !generoFiltro || club.genero === generoFiltro;
      const coincideTexto =
        !term ||
        club.nombre.toLowerCase().includes(term) ||
        (club.libro_titulo ?? '').toLowerCase().includes(term) ||
        (club.creador_nombre ?? '').toLowerCase().includes(term);
      return coincideGenero && coincideTexto;
    });

    const mapa = new Map<string, ClubItem[]>();
    for (const club of filtrados) {
      const key = club.genero || 'Otros';
      const lista = mapa.get(key) ?? [];
      lista.push(club);
      mapa.set(key, lista);
    }

    return Array.from(mapa.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([genero, items]) => ({
        genero,
        items: items.sort((a, b) => a.nombre.localeCompare(b.nombre))
      }));
  });

  ngOnInit(): void {
    this.clubesService.getClubes().subscribe({
      next: (data: ClubItem[]) => {
        this.clubes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el directorio de clubes.');
        this.cargando.set(false);
      }
    });
  }
}
