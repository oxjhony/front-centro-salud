import { DatePipe } from '@angular/common';
import { Component, inject, PendingTasks, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { SearchHit, SearchableType } from '../../core/models';
import { Icon } from '../../shared/icon';
import { LabelPipe } from '../../shared/labels';
import { AUDIENCES, FEATURED_TOPICS } from '../../shared/site-map';
import { VillaFeature } from '../community/villa-feature';

const DETAIL_ROUTE: Record<SearchableType, string> = { initiatives: '/iniciativas', resources: '/recursos', courses: '/cursos' };

/** Lo que la portada dice de cada ruta en una línea, con su icono (el resto vive en la página de la ruta). */
const AUDIENCE_CARD: Record<string, { icon: string; tagline: string }> = {
  'comunidad-y-familias': { icon: 'users', tagline: 'Cuidarte, cuidar a los tuyos y conocer tu territorio.' },
  estudiantes: { icon: 'graduation-cap', tagline: 'El material de tus cursos y estudio con IA.' },
  'docentes-e-investigadores': { icon: 'microscope', tagline: 'Publica, enseña y encuentra con quién colaborar.' },
  'profesionales-e-instituciones': { icon: 'briefcase', tagline: 'Actualización, evidencia y trabajo conjunto.' },
};

/**
 * Portada. Después del carrusel, de lo general a lo particular y alternando el peso visual:
 *   1. Rutas por público (franja clara y compacta: «¿quién eres?»).
 *   2. Temas de la vida cotidiana (tarjetas compactas en rejilla de tres).
 *   3. La huerta comunitaria (el único bloque oscuro entre el carrusel y el pie).
 *   4. Lo último publicado (tres columnas de lectura).
 *   5. Investigación (título a un lado y lista al otro, para romper la repetición de encabezados).
 *   6. Cierre para estudiantes (franja clara).
 * Cada sección tiene una sola acción secundaria, alineada con su título.
 */
@Component({
  selector: 'app-home',
  host: { class: 'home' },
  imports: [RouterLink, DatePipe, LabelPipe, Icon, VillaFeature],
  template: `
    <!-- 1. Rutas por público -->
    <nav class="audiences" aria-label="Rutas por público">
      <p class="audiences-label">Elige tu ruta</p>
      <ul>
        @for (audience of audiences; track audience.slug) {
          <li>
            <a [routerLink]="['/ruta', audience.slug]">
              <span class="route-icon" aria-hidden="true"><app-icon [name]="audience.icon" /></span>
              <span class="route-text">
                <strong>{{ audience.title }}</strong>
                <span>{{ audience.tagline }}</span>
              </span>
              <app-icon class="route-go" name="arrow-up-right" />
            </a>
          </li>
        }
      </ul>
    </nav>

    <!-- 2. Temas -->
    <section aria-labelledby="topics-title">
      <header class="section-head row">
        <div>
          <p class="eyebrow">Temas de salud</p>
          <h2 id="topics-title">¿Sobre qué quieres saber?</h2>
          <p>Explora por interés, etapa de vida o necesidad.</p>
        </div>
        <a class="button secondary" routerLink="/temas">Todos los temas<app-icon name="arrow-right" /></a>
      </header>

      <ul class="topic-cards">
        @for (topic of topics; track topic.slug) {
          <li class="topic-card">
            <span class="topic-icon" aria-hidden="true"><app-icon [name]="topic.icon" /></span>
            <div>
              <h3><a [routerLink]="['/temas', topic.slug]">{{ topic.title }}</a></h3>
              <p>{{ topic.text }}</p>
            </div>
            <app-icon class="topic-go" name="arrow-right" />
          </li>
        }
      </ul>
    </section>

    <!-- 3. Voces del territorio -->
    <app-villa-feature />

    <!-- 4. Lo último publicado -->
    @if (recent().length) {
      <section aria-labelledby="recent-title">
        <header class="section-head row">
          <div>
            <p class="eyebrow">Aprender y compartir</p>
            <h2 id="recent-title">Lo último publicado</h2>
            <p>Recursos, cursos e iniciativas revisados por el equipo docente.</p>
          </div>
          <a class="button secondary" routerLink="/recursos">Biblioteca de recursos<app-icon name="arrow-right" /></a>
        </header>

        <ul class="resource-rows">
          @for (hit of recent(); track hit.type + hit.id) {
            <li>
              <p class="meta">{{ hit.type | label }} · {{ hit.publishedAt | date: 'dd/MM/yyyy' }}</p>
              <h3><a [routerLink]="[route(hit), hit.id]">{{ hit.title }}</a></h3>
              <p>{{ hit.excerpt }}</p>
            </li>
          }
        </ul>
      </section>
    }

    <!-- 5. Investigación y colaboración -->
    <section class="home-split" aria-labelledby="research-title">
      <header class="section-head">
        <p class="eyebrow">Investigación y colaboración</p>
        <h2 id="research-title">Conoce qué se está haciendo</h2>
        <p>Proyectos, producción científica y espacios de encuentro.</p>
        <a class="button secondary" routerLink="/iniciativas">Investigación y proyectos<app-icon name="arrow-right" /></a>
      </header>

      <ul class="news-rows">
        @for (row of news; track row.title) {
          <li>
            <span class="news-icon" aria-hidden="true"><app-icon [name]="row.icon" /></span>
            <div>
              <h3><a [routerLink]="row.route" [fragment]="row.fragment">{{ row.title }}</a></h3>
              <p>{{ row.text }}</p>
            </div>
            <app-icon class="news-go" name="arrow-right" />
          </li>
        }
      </ul>
    </section>

    <!-- 6. Cierre para estudiantes -->
    <a class="study-strip" routerLink="/ruta/estudiantes">
      <span class="study-icon" aria-hidden="true"><app-icon name="sparkles" /></span>
      <span>
        <strong>¿Estudias en la Facultad?</strong>
        Encuentra el material de tus cursos ordenado por tema y pregúntale al asistente de estudio con IA.
      </span>
      <span class="study-go">Empezar<app-icon name="arrow-right" /></span>
    </a>
  `,
})
export class Home {
  private readonly api = inject(Api);

  protected readonly audiences = AUDIENCES.map((audience) => ({ ...audience, ...AUDIENCE_CARD[audience.slug] }));
  protected readonly topics = FEATURED_TOPICS;
  protected readonly recent = signal<SearchHit[]>([]);

  protected readonly news = [
    {
      title: 'Todos los proyectos',
      text: 'Investigación y proyección con sus territorios, tipos y resultados.',
      icon: 'microscope',
      route: '/iniciativas',
      fragment: 'proyectos',
    },
    {
      title: 'Resultados para la comunidad',
      text: 'Publicaciones y tesis con resúmenes comprensibles y materiales de apropiación social.',
      icon: 'book-open-check',
      route: '/iniciativas',
      fragment: 'resultados',
    },
    {
      title: 'Actualidad y agenda',
      text: 'Próximas actividades del Centro. Solo se publican eventos confirmados.',
      icon: 'calendar',
      route: '/quienes-somos',
      fragment: 'agenda',
    },
  ];

  constructor() {
    // Lo ultimo publicado, de cualquier tipo: la busqueda sin texto ordena por fecha de publicacion.
    inject(PendingTasks).run(async () => {
      try {
        this.recent.set((await this.api.search({ pageSize: 3 })).items);
      } catch {
        this.recent.set([]);
      }
    });
  }

  protected route(hit: SearchHit): string {
    return DETAIL_ROUTE[hit.type];
  }
}
