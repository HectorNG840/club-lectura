import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface SeccionInfo {
  titulo: string;
  texto: string;
}

interface PaginaContenido {
  titulo: string;
  subtitulo: string;
  secciones: SeccionInfo[];
}

const CONTENIDOS: Record<string, PaginaContenido> = {
  privacidad: {
    titulo: 'Política de privacidad',
    subtitulo: 'Información sobre el tratamiento de datos en Velum.',
    secciones: [
      {
        titulo: 'Datos recogidos',
        texto: 'Al registrarte únicamente almacenamos tu nombre visible, correo electrónico, contraseña cifrada y, de forma opcional, tu biografía y avatar.'
      },
      {
        titulo: 'Finalidad',
        texto: 'Los datos se usan exclusivamente para gestionar tu cuenta, tus clubes de lectura y tu participación en los foros.'
      },
      {
        titulo: 'Seguridad',
        texto: 'Las contraseñas se almacenan cifradas con bcrypt y los enlaces de recuperación caducan tras 1 hora.'
      }
    ]
  },
  'aviso-legal': {
    titulo: 'Aviso legal',
    subtitulo: 'Identificación y condiciones generales de este proyecto académico.',
    secciones: [
      {
        titulo: 'Objeto del sitio',
        texto: 'Velum es una plataforma web desarrollada como Trabajo de Fin de Máster (UOC) para la gestión de clubes de lectura.'
      },
      {
        titulo: 'Propiedad intelectual',
        texto: 'El código fuente y el diseño visual pertenecen al autor del proyecto. Las portadas y títulos de libros pertenecen a sus respectivos autores y editoriales.'
      }
    ]
  },
  terminos: {
    titulo: 'Términos y condiciones',
    subtitulo: 'Normas básicas de uso de la plataforma.',
    secciones: [
      {
        titulo: 'Uso de la cuenta',
        texto: 'Cada usuario es responsable de la veracidad de sus datos y de mantener la confidencialidad de sus credenciales.'
      },
      {
        titulo: 'Moderación',
        texto: 'La administración puede suspender clubes o cuentas que incumplan las normas de convivencia.'
      }
    ]
  },
  accesibilidad: {
    titulo: 'Declaración de accesibilidad',
    subtitulo: 'Compromiso con el acceso universal a Velum.',
    secciones: [
      {
        titulo: 'Estándares aplicados',
        texto: 'La interfaz se ha diseñado buscando cumplir las pautas WCAG 2.1 nivel AA: HTML semántico, contraste adecuado, etiquetas ARIA en controles interactivos y navegación completa por teclado.'
      },
      {
        titulo: 'Mejora continua',
        texto: 'Se realizan auditorías periódicas con Lighthouse para corregir cualquier barrera detectada.'
      }
    ]
  },
  normas: {
    titulo: 'Normas de la comunidad',
    subtitulo: 'Convivencia en clubes y foros.',
    secciones: [
      {
        titulo: 'Respeto',
        texto: 'Trata con respeto al resto de lectores. No se toleran insultos, acoso ni spam.'
      },
      {
        titulo: 'Avisos de spoilers',
        texto: 'Utiliza la sala adecuada o marca claramente tus mensajes cuando comentes giros importantes de una obra.'
      }
    ]
  },
  faq: {
    titulo: 'Preguntas frecuentes',
    subtitulo: 'Dudas habituales sobre el funcionamiento de Velum.',
    secciones: [
      {
        titulo: '¿Cómo me uno a un club?',
        texto: 'Entra en "Explorar Clubes" o en el "Directorio", abre el club que te interese y pulsa en solicitar acceso.'
      },
      {
        titulo: '¿Cómo cambio mi contraseña?',
        texto: 'Desde "Mi cuenta" → "Editar perfil", o usando el enlace "¿Has olvidado tu contraseña?" en la pantalla de inicio de sesión.'
      },
      {
        titulo: '¿Puedo crear mi propio club?',
        texto: 'Sí, desde "Mis Clubes" puedes crear nuevos clubes, definir hitos de lectura y moderar tu foro.'
      }
    ]
  }
};

@Component({
  selector: 'app-pagina-info',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pagina-info.html',
  styleUrl: './pagina-info.scss'
})
export class PaginaInfo implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly contenido = signal<PaginaContenido | null>(null);

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const slug = data['slug'] as string;
      this.contenido.set(CONTENIDOS[slug] ?? null);
    });
  }
}
