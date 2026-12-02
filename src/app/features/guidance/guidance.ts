import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon';
import { Reveal, RevealText } from '../../shared/reveal';

/**
 * Orientación: derechos, rutas, trámites y preguntas frecuentes. Su alcance es informativo; el
 * aviso de arriba lo dice antes que nada, junto con la línea de emergencias.
 */
@Component({
  selector: 'app-guidance',
  imports: [RouterLink, Icon, Reveal, RevealText],
  template: `
    <header class="page-head" appReveal>
      <p class="eyebrow reveal-item">Orientación</p>
      <h1><app-reveal-text text="Información para orientarte" /></h1>
      <p class="lead"><app-reveal-text text="Derechos, rutas de acceso y trámites explicados en lenguaje claro." /></p>
    </header>

    <p class="notice">
      <strong>Alcance informativo.</strong> Este portal organiza información; no presta atención en salud ni recibe
      solicitudes personales. En una emergencia, llama a la línea <a href="tel:123">123</a>.
    </p>

    <section aria-labelledby="routes-title">
      <h2 class="visually-hidden" id="routes-title">Temas de orientación</h2>
      <ul class="info-grid">
        @for (item of topics; track item.id) {
          <li [id]="item.id">
            <app-icon [name]="item.icon" />
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
            <p class="status">Pendiente: rutas y canales por verificar con los responsables.</p>
          </li>
        }
      </ul>
    </section>

    <section id="preguntas" aria-labelledby="faq-title">
      <header class="section-head">
        <p class="eyebrow">Preguntas frecuentes</p>
        <h2 id="faq-title">Lo que más nos preguntan</h2>
      </header>
      <div class="faq">
        @for (item of faq; track item.q) {
          <details>
            <summary>{{ item.q }}<app-icon name="chevron-down" /></summary>
            <p>{{ item.a }}</p>
            @if (item.link; as link) {
              <p><a [routerLink]="link.route">{{ link.label }}<app-icon name="arrow-right" /></a></p>
            }
          </details>
        }
      </div>
    </section>

    <section id="contacto" class="two-col" aria-labelledby="contact-title">
      <div>
        <p class="eyebrow">Contacto</p>
        <h2 id="contact-title">Hablemos</h2>
        <p>Para preguntas sobre el Centro, sus contenidos o sus cursos.</p>
      </div>
      <aside class="side">
        <ul class="contact-list">
          <li><app-icon name="map-pin" /><span>Calle 65 No 26-10, Manizales, Caldas</span></li>
          <li><app-icon name="phone" /><a href="tel:+5768781500">(+57 6) 878 1500</a></li>
          <li><app-icon name="mail" /><a href="mailto:saludpublica&#64;ucaldas.edu.co">saludpublica&#64;ucaldas.edu.co</a></li>
        </ul>
      </aside>
    </section>
  `,
})
export class Guidance {
  protected readonly topics = [
    {
      id: 'derechos',
      icon: 'scale',
      title: 'Derechos y rutas de acceso',
      text: 'Qué servicios de salud te corresponden y cómo llegar a ellos.',
    },
    {
      id: 'tramites',
      icon: 'clipboard-list',
      title: 'Trámites explicados',
      text: 'Paso a paso de los trámites más comunes ante las entidades de salud.',
    },
    {
      id: 'discapacidad',
      icon: 'accessibility',
      title: 'Discapacidad y apoyos',
      text: 'Apoyos, certificación y recursos para personas con discapacidad y sus cuidadores.',
    },
    {
      id: 'violencias',
      icon: 'shield-check',
      title: 'Violencias y redes de orientación',
      text: 'A dónde acudir y qué redes de apoyo existen en el territorio.',
    },
  ];

  protected readonly faq = [
    {
      q: '¿El Centro presta atención en salud?',
      a: 'No. El Centro Virtual de Salud Pública reúne conocimiento, recursos y formación. Para atención, acude a tu entidad de salud; en una emergencia, llama al 123.',
      link: null,
    },
    {
      q: '¿Cómo encuentro el material de mis cursos?',
      a: 'En Aprender, «Material de mis cursos» reúne el material de Moodle ordenado por tema, semana y formato. Necesitas ingresar con tu cuenta.',
      link: { label: 'Ir a Aprender', route: '/aprender' },
    },
    {
      q: '¿Qué hace el asistente de estudio con IA?',
      a: 'Responde preguntas a partir de los documentos de tus cursos e indica de qué documento sale cada respuesta. Es un apoyo para estudiar, no reemplaza a tus docentes.',
      link: { label: 'Ver la ruta de estudiantes', route: '/ruta/estudiantes' },
    },
    {
      q: '¿Puedo usar y compartir los recursos de la biblioteca?',
      a: 'Sí, según la licencia que indica cada recurso en su ficha. Algunos son de acceso restringido a la comunidad universitaria.',
      link: { label: 'Ir a la biblioteca', route: '/recursos' },
    },
    {
      q: '¿Cómo publico una iniciativa o un recurso?',
      a: 'Con una cuenta de autor puedes crearlos desde «Mi área» y enviarlos a revisión. El equipo editorial los revisa antes de publicarlos.',
      link: { label: 'Ingresar', route: '/ingresar' },
    },
  ];
}
