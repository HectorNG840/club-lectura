import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Club, ClubesService } from '../../services/clubes';

@Component({
  selector: 'app-mis-clubes',
  imports: [RouterLink],
  templateUrl: './mis-clubes.html',
  styleUrl: './mis-clubes.scss'
})
export class MisClubes implements OnInit {
  private readonly clubesService = inject(ClubesService);

  readonly clubes = signal<Club[]>([]);
  readonly cargando = signal(true);
  readonly errorMsg = signal<string | null>(null);

  ngOnInit() {
    this.clubesService.getMisClubes().subscribe({
      next: (data) => {
        this.clubes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMsg.set('No se han podido cargar tus clubes.');
        this.cargando.set(false);
      }
    });
  }
}