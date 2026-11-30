import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
export class Home {
  readonly generos: GeneroCard[] = [
    {
      nombre: 'Fantasía',
      imagen: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=500&q=80'
    },
    {
      nombre: 'Novela Histórica',
      imagen: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=500&q=80'
    },
    {
      nombre: 'Thriller',
      imagen: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=500&q=80'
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
}