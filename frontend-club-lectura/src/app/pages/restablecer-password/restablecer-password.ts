import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-restablecer-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './restablecer-password.html',
  styleUrl: '../login/login.scss'
})
export class RestablecerPassword implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  private token = '';
  readonly cargando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly mostrarPassword = signal(false);
  readonly mostrarConfirm = signal(false);


  readonly form = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') ?? '';
    if (!this.token) {
      this.error.set('Enlace de recuperación no válido.');
    }
  }

  enviar(): void {
    if (this.form.invalid || !this.token) return;

    const { password, confirmPassword } = this.form.getRawValue();
    if (password !== confirmPassword) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.cargando.set(true);
    this.mensaje.set('');
    this.error.set('');

    this.authService.restablecerPassword(this.token, password).subscribe({
      next: (res) => {
        this.mensaje.set(res.message);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al restablecer la contraseña.');
        this.cargando.set(false);
      }
    });
  }
}
