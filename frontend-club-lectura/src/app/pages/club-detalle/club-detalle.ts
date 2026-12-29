import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Club, ClubesService, Hito, MensajeForo, SolicitudClub, SalaForo, MiembroClub } from '../../services/clubes';
import { AuthService } from '../../services/auth';

type TabClub = 'lectura' | 'hitos' | 'foro' | 'solicitudes' | 'miembros';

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

  readonly miembros = signal<MiembroClub[]>([]);
  readonly estadoMembresia = signal<'activo' | 'pendiente' | null>(null);
  readonly solicitudes = signal<SolicitudClub[]>([]);

  readonly tabActiva = signal<TabClub>('lectura');

  readonly hitos = signal<Hito[]>([]);
  readonly mostrarFormHito = signal(false);
  readonly nuevoHitoTitulo = signal('');
  readonly nuevoHitoFecha = signal('');
  readonly nuevoHitoDesc = signal('');
  readonly fechaMinima = new Date().toLocaleDateString('en-CA');
  readonly errorHito = signal<string | null>(null);
  readonly editandoHitoId = signal<number | null>(null);


  readonly editandoClub = signal(false);
  readonly editNombre = signal('');
  readonly editGenero = signal('');
  readonly editPrivacidad = signal<'publico' | 'privado'>('publico');
  readonly editDescripcion = signal('');
  readonly editNormas = signal('');

  readonly mensajes = signal<MensajeForo[]>([]);
  readonly nuevoMensaje = signal('');

  readonly salas = signal<SalaForo[]>([]);
  readonly salaActivaId = signal<number | null>(null);
  readonly mostrarFormSala = signal(false);
  readonly nuevaSalaNombre = signal('');
  readonly nuevaSalaDesc = signal('');
  readonly nuevaSalaSpoilers = signal(false);

  readonly mensajeImportante = signal(false);

  readonly salaActiva = computed(() => {
    const id = this.salaActivaId();
    return this.salas().find((s) => s.id_sala === id) ?? null;
  });

  readonly esCreador = computed(() => {
    const user = this.authService.currentUser();
    const currentClub = this.club();
    return Boolean(user && currentClub && user.id_usuario === currentClub.id_creador);
  });

  readonly puedeAccederContenido = computed(() => {
    return this.esCreador() || this.estadoMembresia() === 'activo';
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
        this.estadoMembresia.set(data.estado_membresia ?? null);
        this.cargando.set(false);

        if (this.puedeAccederContenido()) {
          this.cargarSalas(id);
          this.cargarMiembros(id);
        } else {
          this.salas.set([]);
          this.salaActivaId.set(null);
          this.mensajes.set([]);
        }

        if (this.esCreador()) {
          this.cargarSolicitudes(id);
        }
      },
      error: () => {
        this.errorMsg.set('No se ha podido cargar el club o no existe.');
        this.cargando.set(false);
      }
    });

    this.clubesService.getHitos(id).subscribe({
      next: (data) => this.hitos.set(data)
    });
  }


  cargarSolicitudes(idClub: number) {
    this.clubesService.getSolicitudes(idClub).subscribe({
      next: (data) => this.solicitudes.set(data)
    });
  }

  cargarMiembros(idClub: number) {
    this.clubesService.getMiembros(idClub).subscribe({
      next: (lista) => this.miembros.set(lista),
      error: () => this.miembros.set([])
    });
  }

  expulsar(miembro: MiembroClub) {
    const currentClub = this.club();
    if (!currentClub) return;

    const confirmado = confirm(`¿Seguro que quieres expulsar a ${miembro.nombre} del club?`);
    if (!confirmado) return;

    this.procesando.set(true);
    this.clubesService.expulsarMiembro(currentClub.id_club, miembro.id_usuario).subscribe({
      next: () => {
        this.miembros.update((lista) =>
          lista.filter((m) => m.id_usuario !== miembro.id_usuario)
        );
        this.club.update((c) =>
          c ? { ...c, total_miembros: Math.max(0, c.total_miembros - 1) } : c
        );
        this.feedbackMsg.set(`Se ha expulsado a ${miembro.nombre} del club.`);
        this.procesando.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo expulsar al miembro.');
        this.procesando.set(false);
      }
    });
  }


  gestionarSolicitud(idUsuario: number, accion: 'aceptar' | 'rechazar') {
    const currentClub = this.club();
    if (!currentClub) return;

    this.procesando.set(true);
    this.errorMsg.set(null);
    this.feedbackMsg.set(null);

    this.clubesService.responderSolicitud(currentClub.id_club, idUsuario, accion).subscribe({
      next: (res) => {
        this.feedbackMsg.set(res.message);
        this.solicitudes.update((lista) => lista.filter((s) => s.id_usuario !== idUsuario));
        if (accion === 'aceptar') {
          this.cargarClub(currentClub.id_club);
        }
        this.procesando.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo procesar la solicitud.');
        this.procesando.set(false);
      }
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

    abrirEdicionHito(hito: Hito) {
    this.errorHito.set(null);
    this.editandoHitoId.set(hito.id_hito);
    this.nuevoHitoTitulo.set(hito.titulo);
    this.nuevoHitoFecha.set(hito.fecha_objetivo);
    this.nuevoHitoDesc.set(hito.descripcion || '');
    this.mostrarFormHito.set(true);
  }

  cancelarFormHito() {
    this.mostrarFormHito.set(false);
    this.editandoHitoId.set(null);
    this.nuevoHitoTitulo.set('');
    this.nuevoHitoFecha.set('');
    this.nuevoHitoDesc.set('');
    this.errorHito.set(null);
  }

  guardarHito() {
    const currentClub = this.club();
    const titulo = this.nuevoHitoTitulo().trim();
    const fecha_objetivo = this.nuevoHitoFecha();
    const descripcion = this.nuevoHitoDesc().trim();

    if (!currentClub || !titulo || !fecha_objetivo) {
      this.errorHito.set('Título y fecha límite son obligatorios.');
      return;
    }

    this.errorHito.set(null);
    const idEdit = this.editandoHitoId();

    if (idEdit) {
      this.clubesService
        .updateHito(currentClub.id_club, idEdit, { titulo, descripcion, fecha_objetivo })
        .subscribe({
          next: (hitoActualizado) => {
            this.hitos.update((lista) =>
              lista
                .map((h) => (h.id_hito === idEdit ? hitoActualizado : h))
                .sort((a, b) => a.fecha_objetivo.localeCompare(b.fecha_objetivo))
            );
            this.feedbackMsg.set('Hito actualizado correctamente.');
            this.cancelarFormHito();
          },
          error: (err) => {
            this.errorHito.set(err.error?.message || 'No se pudo actualizar el hito.');
          }
        });
    } else {
      this.clubesService
        .createHito(currentClub.id_club, { titulo, descripcion, fecha_objetivo })
        .subscribe({
          next: (hitoCreado) => {
            this.hitos.update((lista) =>
              [...lista, hitoCreado].sort((a, b) => a.fecha_objetivo.localeCompare(b.fecha_objetivo))
            );
            this.feedbackMsg.set('Hito añadido correctamente.');
            this.cancelarFormHito();
          },
          error: (err) => {
            this.errorHito.set(err.error?.message || 'No se pudo guardar el hito.');
          }
        });
    }
  }

  eliminarHito(hito: Hito) {
    const currentClub = this.club();
    if (!currentClub) return;

    const confirmado = confirm(`¿Seguro que quieres eliminar el hito "${hito.titulo}"?`);
    if (!confirmado) return;

    this.clubesService.deleteHito(currentClub.id_club, hito.id_hito).subscribe({
      next: () => {
        this.hitos.update((lista) => lista.filter((h) => h.id_hito !== hito.id_hito));
        this.feedbackMsg.set('Hito eliminado correctamente.');
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo eliminar el hito.');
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

  cargarSalas(idClub: number) {
    this.clubesService.getSalas(idClub).subscribe({
      next: (lista) => {
        this.salas.set(lista);
        if (lista.length > 0) {
          const actualSigueExistiendo = lista.some((s) => s.id_sala === this.salaActivaId());
          const idSeleccionada = actualSigueExistiendo ? this.salaActivaId()! : lista[0].id_sala;
          this.seleccionarSala(idSeleccionada);
        } else {
          this.salaActivaId.set(null);
          this.cargarMensajes(idClub, null);
        }
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudieron cargar las salas del foro.');
      }
    });
  }

  seleccionarSala(idSala: number) {
    const currentClub = this.club();
    if (!currentClub) return;

    this.salaActivaId.set(idSala);
    this.cargarMensajes(currentClub.id_club, idSala);
  }

  cargarMensajes(idClub: number, idSala: number | null) {
    this.clubesService.getMensajes(idClub, idSala).subscribe({
      next: (msgs) => this.mensajes.set(msgs),
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudieron cargar los mensajes.');
      }
    });
  }

  crearSala() {
    const currentClub = this.club();
    const nombre = this.nuevaSalaNombre().trim();
    if (!currentClub || !nombre) return;

    this.clubesService
      .createSala(currentClub.id_club, {
        nombre,
        descripcion: this.nuevaSalaDesc().trim(),
        es_spoilers: this.nuevaSalaSpoilers()
      })
      .subscribe({
        next: (salaCreada) => {
          this.salas.update((lista) => [...lista, salaCreada]);
          this.nuevaSalaNombre.set('');
          this.nuevaSalaDesc.set('');
          this.nuevaSalaSpoilers.set(false);
          this.mostrarFormSala.set(false);
          this.seleccionarSala(salaCreada.id_sala);
        },
        error: (err) => {
          this.errorMsg.set(err.error?.message || 'No se pudo crear la sala.');
        }
      });
  }

  eliminarSala(idSala: number) {
    const currentClub = this.club();
    if (!currentClub) return;

    const confirmado = confirm('¿Eliminar esta sala y todos sus mensajes?');
    if (!confirmado) return;

    this.clubesService.deleteSala(currentClub.id_club, idSala).subscribe({
      next: () => {
        const restantes = this.salas().filter((s) => s.id_sala !== idSala);
        this.salas.set(restantes);
        if (restantes.length > 0) {
          this.seleccionarSala(restantes[0].id_sala);
        } else {
          this.salaActivaId.set(null);
          this.mensajes.set([]);
        }
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo eliminar la sala.');
      }
    });
  }

  publicarMensaje() {
    const currentClub = this.club();
    const contenido = this.nuevoMensaje().trim();
    if (!currentClub || !contenido) return;

    const idSala = this.salaActivaId();

    this.clubesService
      .createMensaje(currentClub.id_club, contenido, idSala, this.mensajeImportante())
      .subscribe({
        next: (msgGuardado) => {
          this.mensajes.update((lista) =>
            [msgGuardado, ...lista].sort((a, b) => (b.es_importante ?? 0) - (a.es_importante ?? 0))
          );
          if (idSala) {
            this.salas.update((lista) =>
              lista.map((s) =>
                s.id_sala === idSala ? { ...s, total_mensajes: s.total_mensajes + 1 } : s
              )
            );
          }
          this.nuevoMensaje.set('');
          this.mensajeImportante.set(false);
        },
        error: (err) => {
          this.errorMsg.set(err.error?.message || 'No se pudo publicar el comentario.');
        }
      });
  }

  puedeBorrarMensaje(msg: MensajeForo): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return this.esCreador() || msg.id_usuario === user.id_usuario;
  }

  eliminarMensaje(msg: MensajeForo) {
    const currentClub = this.club();
    if (!currentClub) return;

    const confirmado = confirm('¿Seguro que quieres eliminar este mensaje?');
    if (!confirmado) return;

    this.clubesService.deleteMensaje(currentClub.id_club, msg.id_mensaje).subscribe({
      next: () => {
        this.mensajes.update((lista) => lista.filter((m) => m.id_mensaje !== msg.id_mensaje));
        if (msg.id_sala) {
          this.salas.update((lista) =>
            lista.map((s) =>
              s.id_sala === msg.id_sala
                ? { ...s, total_mensajes: Math.max(0, s.total_mensajes - 1) }
                : s
            )
          );
        }
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'No se pudo eliminar el mensaje.');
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
        this.estadoMembresia.set(res.estado === 'pendiente' ? 'pendiente' : 'activo');
        this.feedbackMsg.set(res.message || 'Solicitud procesada correctamente.');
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
        this.estadoMembresia.set(null);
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