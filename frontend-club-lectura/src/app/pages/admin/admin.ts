import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, MetricasAdmin, UsuarioAdmin, ClubAdmin } from '../../services/admin';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);

  metricas = signal<MetricasAdmin>({ totalUsuarios: 0, totalClubes: 0, totalMensajes: 0 });
  usuarios = signal<UsuarioAdmin[]>([]);
  clubes = signal<ClubAdmin[]>([]);
  cargando = signal<boolean>(true);
  mensaje = signal<string>('');
  error = signal<string>('');

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando.set(true);
    this.error.set('');

    this.adminService.getMetricas().subscribe({
      next: (data) => this.metricas.set(data),
      error: () => this.error.set('No se pudieron cargar las métricas.')
    });

    this.adminService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de usuarios.');
        this.cargando.set(false);
      }
    });

    this.adminService.getClubes().subscribe({
      next: (data) => this.clubes.set(data),
      error: () => this.error.set('No se pudo cargar el listado de clubes.')
    });
  }

  onCambiarRol(usuario: UsuarioAdmin, nuevoRol: 'lector' | 'coordinador' | 'admin'): void {
    this.adminService.cambiarRol(usuario.id_usuario, nuevoRol).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargarDatos();
      },
      error: () => this.error.set('Error al actualizar el rol.')
    });
  }

  onToggleEstado(usuario: UsuarioAdmin): void {
    const nuevoEstado = !Boolean(usuario.activo);
    this.adminService.cambiarEstado(usuario.id_usuario, nuevoEstado).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargarDatos();
      },
      error: () => this.error.set('Error al cambiar el estado del usuario.')
    });
  }

  onEliminarUsuario(usuario: UsuarioAdmin): void {
    if (!confirm(`¿Seguro que quieres eliminar a ${usuario.nombre}?`)) return;

    this.adminService.eliminarUsuario(usuario.id_usuario).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargarDatos();
      },
      error: () => this.error.set('Error al eliminar el usuario.')
    });
  }

  onToggleEstadoClub(club: ClubAdmin): void {
    const nuevoEstado = club.estado === 'activo' ? 'suspendido' : 'activo';
    this.adminService.cambiarEstadoClub(club.id_club, nuevoEstado).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargarDatos();
      },
      error: () => this.error.set('Error al cambiar el estado del club.')
    });
  }

  onEliminarClub(club: ClubAdmin): void {
    if (!confirm(`¿Seguro que quieres eliminar el club "${club.nombre}"?`)) return;

    this.adminService.eliminarClub(club.id_club).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargarDatos();
      },
      error: () => this.error.set('Error al eliminar el club.')
    });
  }
}
