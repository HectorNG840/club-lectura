import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, Usuario } from '../../services/auth';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss'
})
export class Perfil implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly usuario = signal<Usuario | null>(null);
  readonly editando = signal(false);
  readonly mensajeExito = signal('');
  readonly mensajeError = signal('');
  readonly guardando = signal(false);

  readonly avataresDisponibles: string[] = [
    '/avatars/default.png',
    '/avatars/default.png',
    '/avatars/default.png',
    '/avatars/default.png',
    '/avatars/default.png',
    '/avatars/default.png'
  ];

  readonly perfilForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    currentPassword: ['', Validators.required],
    password: [''],
    biografia: [''],
    avatar_url: ['/avatars/avatar-1.png']
  });

  ngOnInit(): void {
    this.authService.getPerfil().subscribe({
      next: (user) => {
        this.usuario.set(user);
        this.cargarFormulario(user);
      },
      error: () => {
        this.mensajeError.set('No se pudieron cargar los datos del perfil.');
      }
    });
  }


  private cargarFormulario(user: Usuario): void {
    this.perfilForm.patchValue({
      nombre: user.nombre,
      email: user.email,
      currentPassword: '',
      password: '',
      biografia: user.biografia ?? '',
      avatar_url: user.avatar_url || this.avataresDisponibles[0]
    });
  }

  activarEdicion(): void {
    const user = this.usuario();
    if (user) this.cargarFormulario(user);
    this.mensajeExito.set('');
    this.mensajeError.set('');
    this.editando.set(true);
  }

  cancelarEdicion(): void {
    const user = this.usuario();
    if (user) this.cargarFormulario(user);
    this.editando.set(false);
  }

  seleccionarAvatar(url: string): void {
    this.perfilForm.patchValue({ avatar_url: url });
  }

  guardarCambios(): void {
    if (this.perfilForm.invalid) return;

    this.guardando.set(true);
    this.mensajeExito.set('');
    this.mensajeError.set('');

    const formVal = this.perfilForm.getRawValue();
    const payload = {
      nombre: formVal.nombre,
      email: formVal.email,
      currentPassword: formVal.currentPassword,
      password: formVal.password.trim() || undefined,
      biografia: formVal.biografia,
      avatar_url: formVal.avatar_url
    };

    this.authService.updatePerfil(payload).subscribe({
      next: (res) => {
        this.usuario.set(res.usuario);
        this.cargarFormulario(res.usuario);
        this.mensajeExito.set('Perfil actualizado correctamente.');
        this.editando.set(false);
        this.guardando.set(false);
      },
      error: (err) => {
        this.mensajeError.set(err.error?.message || 'Error al guardar los cambios.');
        this.guardando.set(false);
      }
    });
  }
}
