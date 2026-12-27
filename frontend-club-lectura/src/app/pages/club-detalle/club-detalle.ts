import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Club, ClubesService, Hito, MensajeForo } from '../../services/clubes';
import { AuthService } from '../../services/auth';

type TabClub = 'lectura' | 'hitos' | 'foro';


@Component({
  selector: 'app-club-detalle',
  imports: [RouterLink, FormsModule],
  templateUrl: './club-detalle.html',
  styleUrl: './club-detalle.scss'
})
export class ClubDetalle implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clubesService = inject(ClubesService);
  readonly authService = inject(AuthService);

  readonly club = signal<Club | null>(null);
  readonly cargando = signal(true);
  readonly procesando = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly feedbackMsg = signal<string | null>(null);
  readonly esMiembro = signal(false);

  readonly tabActiva = signal<TabClub>('lectura');

  readonly hitos = signal<Hito[]>([]);
  readonly mostrarFormHito = signal(false);
  readonly nuevoHitoTitulo = signal('');
  readonly nuevoHitoFecha = signal('');
  readonly nuevoHitoDesc = signal('');
  readonly fechaMinima = new Date().toLocaleDateString('en-CA');
  readonly errorHito = signal<string | null>(null);

  readonly editandoClub = signal(false);
  readonly editNombre = signal('');
  readonly editGenero = signal('');
  readonly editPrivacidad = signal<'publico' | 'privado'>('publico');
  readonly editDescripcion = signal('');
  readonly editNormas = signal('');

  readonly mensajes = signal<MensajeForo[]>([]);
  readonly nuevoMensaje = signal('');

  readonly esCreador = computed(() => {
    const user = this.authService.currentUser();
    const currentClub = this.club();
    return Boolean(user && currentClub && user.id_usuario === currentClub.id_creador);
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/clubes']);
      return;
    }

    this.cargarClub(id);
  }

  cargarClub(id: number) {
    this.cargando.set(true);
    this.errorMsg.set(null);

    this.clubesService.getClubById(id).subscribe({
      next: (data) => {
        this.club.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMsg.set('No se ha podido cargar el club o no existe.');
        this.cargando.set(false);
      }
    });

    this.clubesService.getHitos(id).subscribe({
      next: (data) => this.hitos.set(data)
    });

    this.clubesService.getMensajes(id).subscribe({
      next: (data) => this.mensajes.set(data)
    });
  }

    abrirEdicion() {
    const currentClub = this.club();
    if (!currentClub) return;

    this.editNombre.set(currentClub.nombre);
    this.editGenero.set(currentClub.genero);
    this.editPrivacidad.set(currentClub.privacidad);
    this.editDescripcion.set(currentClub.descripcion || '');
    this.editNormas.set(currentClub.normas || '');
    this.errorMsg.set(null);
    this.feedbackMsg.set(null);
    this.editandoClub.set(true);
  }

  cancelarEdicion() {
    this.editandoClub.set(false);
  }

  guardarCambiosClub() {
    const currentClub = this.club();
    const nombre = this.editNombre().trim();
    const genero = this.editGenero().trim();
    if (!currentClub || !nombre || !genero) return;

    this.procesando.set(true);
    this.errorMsg.set(null);
    this.feedbackMsg.set(null);

    this.clubesService
      .updateClub(currentClub.id_club, {
        nombre,
        genero,
        privacidad: this.editPrivacidad(),
        descripcion: this.editDescripcion().trim(),
        normas: this.editNormas().trim()
      })
      .subscribe({
        next: (clubActualizado) => {
          this.club.set(clubActualizado);
          this.editandoClub.set(false);
          this.feedbackMsg.set('Datos del club actualizados correctamente.');
          this.procesando.set(false);
        },
        error: (err) => {
          this.errorMsg.set(err.error?.message || 'No se pudieron guardar los cambios del club.');
          this.procesando.set(false);
        }
      });
  }

  cambiarTab(tab: TabClub) {
    this.tabActiva.set(tab);
  }

  agregarHito() {
    const currentClub = this.club();
    const titulo = this.nuevoHitoTitulo().trim();
    const fecha = this.nuevoHitoFecha();
    if (!currentClub || !titulo || !fecha) return;

    if (fecha < this.fechaMinima) {
      this.errorHito.set('La fecha del hito no puede ser anterior a hoy.');
      return;
    }

    this.errorHito.set(null);

    this.clubesService
      .createHito(currentClub.id_club, {
        titulo,
        descripcion: this.nuevoHitoDesc().trim(),
        fecha_objetivo: fecha
      })
      .subscribe({
        next: (hitoGuardado) => {
          this.hitos.update((lista) =>
            [...lista, hitoGuardado].sort((a, b) => a.fecha_objetivo.localeCompare(b.fecha_objetivo))
          );
          this.nuevoHitoTitulo.set('');
          this.nuevoHitoFecha.set('');
          this.nuevoHitoDesc.set('');
          this.mostrarFormHito.set(false);
        },
        error: (err) => {
          this.errorHito.set(err.error?.message || 'Error al guardar el hito.');
        }
      });
  }

  formatearFecha(fechaIso: string): string {
    const [anio, mes, dia] = fechaIso.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);

    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
      .format(fecha)
      .replace('.', '');
  }

  publicarMensaje() {
    const currentClub = this.club();
    const contenido = this.nuevoMensaje().trim();
    if (!currentClub || !contenido) return;

    this.clubesService.createMensaje(currentClub.id_club, contenido).subscribe({
      next: (msgGuardado) => {
        this.mensajes.update((lista) => [msgGuardado, ...lista]);
        this.nuevoMensaje.set('');
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo publicar el comentario.');
      }
    });
  }

  unirse() {
    const currentClub = this.club();
    if (!currentClub) return;

    this.procesando.set(true);
    this.feedbackMsg.set(null);
    this.errorMsg.set(null);

    this.clubesService.unirseClub(currentClub.id_club).subscribe({
      next: (res) => {
        this.esMiembro.set(true);
        this.feedbackMsg.set(res.message || 'Te has unido al club correctamente.');
        this.cargarClub(currentClub.id_club);
        this.procesando.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo completar la solicitud.');
        this.procesando.set(false);
      }
    });
  }

  salir() {
    const currentClub = this.club();
    if (!currentClub) return;

    this.procesando.set(true);
    this.feedbackMsg.set(null);
    this.errorMsg.set(null);

    this.clubesService.salirClub(currentClub.id_club).subscribe({
      next: (res) => {
        this.esMiembro.set(false);
        this.feedbackMsg.set(res.message || 'Has salido del club.');
        this.cargarClub(currentClub.id_club);
        this.procesando.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo salir del club.');
        this.procesando.set(false);
      }
    });
  }

  eliminar() {
    const currentClub = this.club();
    if (!currentClub) return;

    const confirmado = confirm(`¿Seguro que quieres eliminar el club "${currentClub.nombre}"?`);
    if (!confirmado) return;

    this.procesando.set(true);
    this.clubesService.deleteClub(currentClub.id_club).subscribe({
      next: () => this.router.navigate(['/clubes']),
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo eliminar el club.');
        this.procesando.set(false);
      }
    });
  }
}