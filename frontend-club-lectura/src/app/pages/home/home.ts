import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Club, ClubesService } from '../../services/clubes';

interface GeneroCard {
  nombre: string;
  imagen: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  private readonly clubesService = inject(ClubesService);

  readonly clubesRecientes = signal<Club[]>([]);
  readonly cargandoClubes = signal(true);

  readonly generos: GeneroCard[] = [
    {
      nombre: 'Fantasía',
      imagen: 'https://images.unsplash.com/photo-1631610039335-3de4e10e13c0?q=80&w=699&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
    },
    {
      nombre: 'Novela Histórica',
      imagen: 'https://images.unsplash.com/photo-1757902068898-a1eac3c1048e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
    },
    {
      nombre: 'Thriller',
      imagen: 'https://images.unsplash.com/photo-1495709165577-351d14380bdd?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
    },
    {
      nombre: 'Ciencia Ficción',
      imagen: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=500&q=80'
    },
    {
      nombre: 'Ensayo',
      imagen: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=500&q=80'
    }
  ];

  ngOnInit() {
    this.clubesService.getClubes().subscribe({
      next: (clubes) => {
        this.clubesRecientes.set(clubes.slice(0, 4));
        this.cargandoClubes.set(false);
      },
      error: () => {
        this.cargandoClubes.set(false);
      }
    });
  }
}