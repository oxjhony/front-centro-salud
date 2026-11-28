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

/**
 * Portada: después del carrusel, cuatro rutas por público, los temas de la vida cotidiana, la
 * huerta comunitaria, lo último publicado y la investigación. Es la alternativa híbrida de la
 * propuesta: se entra por una pregunta cotidiana o por una tarea académica.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe, LabelPipe, Icon, VillaFeature],
  template: `
    <!-- Accesos por público -->
    <nav class="audiences" aria-label="Rutas por público">
      <p class="audiences-label">Elige tu ruta</p>
      <ul>
        @for (audience of audiences; track audience.slug) {
          <li>
            <a [routerLink]="['/ruta', audience.slug]">
              <span>{{ audience.title }}</span>
              <app-icon name="arrow-up-right" />
            </a>
          </li>
        }
      </ul>
    </nav>

    <!-- Temas -->
    <section aria-labelledby="topics-title">
      <header class="section-head row">
        <div>
          <p class="eyebrow">Encuentra tu tema</p>
          <h2 id="topics-title">Información para la vida cotidiana</h2>
          <p>Explora por interés, etapa de vida o necesidades de aprendizaje.</p>
        </div>
        <a class="button secondary" routerLink="/temas">Todos los temas<app-icon name="arrow-right" /></a>
      </header>

      <ul class="topic-cards">
        @for (topic of topics; track topic.slug; let index = $index) {
          <li class="topic-card">
            <div class="topic-visual" aria-hidden="true">
              <span class="topic-icon"><app-icon [name]="topic.icon" /></span>
              <span class="topic-num">0{{ index + 1 }}</span>
            </div>
            <div class="topic-body">
              <h3><a [routerLink]="['/temas', topic.slug]">{{ topic.title }}</a></h3>
              <p>{{ topic.text }}</p>
              <span class="topic-go" aria-hidden="true">Explorar<app-icon name="arrow-right" /></span>
            </div>
          </li>
        }
      </ul>
    </section>

    <!-- Voces del territorio -->
    <app-villa-feature />

    <!-- Aprender y compartir -->
    <section aria-labelledby="learn-title">
      <header class="section-head row">
        <div>
          <p class="eyebrow">Aprender y compartir</p>
          <h2 id="learn-title">Recursos para diferentes miradas</h2>
          <p>Lo último que el Centro publicó, revisado por su equipo docente.</p>
        </div>
        <a class="button secondary" routerLink="/recursos">Biblioteca de recursos<app-icon name="arrow-right" /></a>
      </header>

      @if (recent().length) {
        <ul class="resource-rows">
          @for (hit of recent(); track hit.type + hit.id) {
            <li>
              <p class="meta">{{ hit.type | label }} · {{ hit.publishedAt | date: 'dd/MM/yyyy' }}</p>
              <h3><a [routerLink]="[route(hit), hit.id]">{{ hit.title }}</a></h3>
              <p>{{ hit.excerpt }}</p>
            </li>
          }
        </ul>
      }

      <a class="study-strip" routerLink="/ruta/estudiantes">
        <span class="study-icon" aria-hidden="true"><app-icon name="sparkles" /></span>
        <span>
          <strong>¿Estudias en la Facultad?</strong>
          Encuentra el material de tus cursos ordenado por tema y pregúntale al asistente de estudio con IA.
        </span>
        <span class="study-go">Empezar<app-icon name="arrow-right" /></span>
      </a>
    </section>

    <!-- Investigación y colaboración -->
    <section aria-labelledby="research-title">
      <header class="section-head row">
        <div>
          <p class="eyebrow">Investigación y colaboración</p>
          <h2 id="research-title">Conoce qué se está haciendo</h2>
          <p>Proyectos, producción científica y espacios de encuentro.</p>
        </div>
        <a class="button secondary" routerLink="/iniciativas">Investigación y proyectos<app-icon name="arrow-right" /></a>
      </header>

      <ul class="news-rows">
        @for (row of news; track row.title) {
          <li>
            <strong>{{ row.title }}</strong>
            <p>{{ row.text }}</p>
            <a [routerLink]="row.route" [fragment]="row.fragment">{{ row.action }}<app-icon name="arrow-right" /></a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Home {
  private readonly api = inject(Api);

  protected readonly audiences = AUDIENCES;
  protected readonly topics = FEATURED_TOPICS;
  protected readonly recent = signal<SearchHit[]>([]);

  protected readonly news = [
    {
      title: 'Todos los proyectos',
      text: 'Iniciativas de investigación y proyección con sus territorios, tipos y resultados.',
      action: 'Explorar proyectos',
      route: '/iniciativas',
      fragment: 'proyectos',
    },
    {
      title: 'Resultados para la comunidad',
      text: 'Publicaciones y tesis acompañadas de resúmenes comprensibles y materiales de apropiación social.',
      action: 'Ver resultados',
      route: '/iniciativas',
      fragment: 'resultados',
    },
    {
      title: 'Actualidad y agenda',
      text: 'Próximas actividades del Centro. Aquí se publicarán únicamente eventos confirmados.',
      action: 'Ver agenda',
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
