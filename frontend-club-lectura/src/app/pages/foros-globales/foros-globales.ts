import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { ForosService, MensajeGlobal } from '../../services/foros';

@Component({
  selector: 'app-foros-globales',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './foros-globales.html',
  styleUrl: './foros-globales.scss'
})
export class ForosGlobales implements OnInit {
  private readonly forosService = inject(ForosService);
  readonly authService = inject(AuthService);

  readonly salas = ['General', 'Recomendaciones', 'Debates abiertos', 'Off-topic'];
  readonly salaActiva = signal('General');
  readonly mensajes = signal<MensajeGlobal[]>([]);
  readonly cargando = signal(true);
  readonly publicando = signal(false);
  readonly error = signal('');

  readonly nuevoTitulo = signal('');
  readonly nuevoContenido = signal('');

  ngOnInit(): void {
    this.cargarMensajes();
  }

  cambiarSala(sala: string): void {
    this.salaActiva.set(sala);
    this.cargarMensajes();
  }

  cargarMensajes(): void {
    this.cargando.set(true);
    this.error.set('');
    this.forosService.getMensajesGlobales(this.salaActiva()).subscribe({
      next: (data: MensajeGlobal[]) => {
        this.mensajes.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los mensajes de esta sala.');
        this.cargando.set(false);
      }
    });
  }

  publicar(): void {
    const contenido = this.nuevoContenido().trim();
    if (!contenido) return;

    this.publicando.set(true);
    this.error.set('');

    this.forosService
      .crearMensajeGlobal({
        sala: this.salaActiva(),
        titulo: this.nuevoTitulo().trim() || undefined,
        contenido
      })
      .subscribe({
        next: (nuevo: MensajeGlobal) => {
          this.mensajes.update((lista) => [nuevo, ...lista]);
          this.nuevoTitulo.set('');
          this.nuevoContenido.set('');
          this.publicando.set(false);
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Error al publicar el mensaje.');
          this.publicando.set(false);
        }
      });
  }

  borrar(id: number): void {
    this.forosService.eliminarMensajeGlobal(id).subscribe({
      next: () => {
        this.mensajes.update((lista) => lista.filter((m) => m.id_mensaje !== id));
      },
      error: () => {
        this.error.set('No se pudo eliminar el mensaje.');
      }
    });
  }

  puedeBorrar(msg: MensajeGlobal): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return user.id_usuario === msg.id_usuario || user.rol === 'admin';
  }

}