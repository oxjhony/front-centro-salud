import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, PendingTasks, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, errorMessage } from '../../core/api';
import { SearchableType, SearchHit } from '../../core/models';
import { Art } from '../../shared/art';
import { Icon } from '../../shared/icon';
import { LabelPipe } from '../../shared/labels';
import { topicBySlug, TOPICS } from '../../shared/site-map';
import { TermTags } from '../../shared/taxonomy';

const DETAIL_ROUTE: Record<SearchableType, string> = { initiatives: '/iniciativas', resources: '/recursos', courses: '/cursos' };

type Kind = '' | SearchableType;

/**
 * Página de un tema: presentación con ilustración, lo publicado sobre el tema (proyectos, recursos
 * y cursos, de la búsqueda del portal), temas relacionados y orientación. Un tema desconocido
 * lleva de vuelta al índice.
 */
@Component({
  selector: 'app-topic-page',
  imports: [RouterLink, DatePipe, Art, Icon, LabelPipe, TermTags],
  template: `
    @if (topic(); as topic) {
      <section class="topic-hero" aria-labelledby="topic-title">
        <div>
          <p class="eyebrow">Temas de salud</p>
          <h1 id="topic-title">{{ topic.title }}</h1>
          <p class="lead">{{ topic.text }}</p>
          <p class="actions">
            <a class="button" routerLink="." fragment="aprende">Explorar contenidos<app-icon name="arrow-right" /></a>
            <a class="button secondary" routerLink="/orientacion">Orientación</a>
          </p>
        </div>
        <div class="topic-art">
          <app-art [name]="topic.art" [icon]="topic.icon" />
        </div>
      </section>

      <section id="aprende" class="soft-block" aria-labelledby="learn-title">
        <header class="section-head">
          <h2 id="learn-title">Aprende a tu manera</h2>
          <p>Proyectos, recursos y cursos publicados por el Centro sobre este tema.</p>
        </header>

        <div class="kind-filter" role="group" aria-label="Tipo de contenido">
          @for (option of kinds; track option.value) {
            <button
              type="button"
              class="chip"
              [attr.aria-pressed]="kind() === option.value"
              (click)="kind.set(option.value)"
            >
              {{ option.label }}
            </button>
          }
        </div>

        @if (error()) {
          <p class="notice error" role="alert">{{ error() }}</p>
        } @else if (hits(); as hits) {
          <p class="meta" aria-live="polite">{{ total() }} {{ total() === 1 ? 'contenido publicado' : 'contenidos publicados' }}</p>
          @if (hits.length) {
            <ul class="cards">
              @for (hit of hits; track hit.type + hit.id) {
                <li class="card">
                  <p class="meta">{{ hit.type | label }} · {{ hit.publishedAt | date: 'dd/MM/yyyy' }}</p>
                  <h3><a [routerLink]="[route(hit), hit.id]">{{ hit.title }}</a></h3>
                  <p>{{ hit.excerpt }}</p>
                  <app-term-tags [terms]="hit.terms" />
                </li>
              }
            </ul>
            @if (total() > hits.length) {
              <p>
                <a class="button secondary" routerLink="/buscar" [queryParams]="{ q: topic.query, tipo: kind() || null }">
                  Ver los {{ total() }} resultados<app-icon name="arrow-right" />
                </a>
              </p>
            }
          } @else {
            <div class="empty">
              <p><strong>Aún no hay contenidos publicados sobre este tema.</strong></p>
              <p>El equipo del Centro está preparando materiales. Mientras tanto, prueba con la búsqueda del portal.</p>
              <a class="button secondary" routerLink="/buscar">Ir a buscar</a>
            </div>
          }
        } @else {
          <p class="loading" role="status">Buscando contenidos…</p>
        }
      </section>

      <section class="two-col" aria-labelledby="connect-title">
        <div>
          <p class="eyebrow">Conectar los temas</p>
          <h2 id="connect-title">Este tema también se relaciona con</h2>
          <ul class="chip-list">
            @for (related of related(); track related.slug) {
              <li>
                <a [routerLink]="['/temas', related.slug]"><app-icon [name]="related.icon" />{{ related.title }}</a>
              </li>
            }
          </ul>
        </div>
        <aside class="side">
          <h3>Orientación y redes</h3>
          <p>Los canales, responsables y rutas institucionales se confirman antes de publicarse.</p>
          <p class="status">Este portal organiza información; no presta atención en salud ni recibe solicitudes.</p>
          <a routerLink="/orientacion">Ir a Orientación<app-icon name="arrow-right" /></a>
        </aside>
      </section>
    } @else {
      <div class="empty">
        <p><strong>No encontramos ese tema.</strong></p>
        <p>Puede que el enlace haya cambiado. Revisa el índice de temas.</p>
        <a class="button" routerLink="/temas">Ver todos los temas</a>
      </div>
    }
  `,
})
export class TopicPage {
  private readonly api = inject(Api);
  private readonly tasks = inject(PendingTasks);

  /** Del segmento `:slug` de la ruta. */
  readonly slug = input.required<string>();

  protected readonly topic = computed(() => topicBySlug(this.slug()));
  protected readonly related = computed(() =>
    (this.topic()?.related ?? []).map((slug) => TOPICS.find((topic) => topic.slug === slug)!).filter(Boolean),
  );

  protected readonly kinds: { value: Kind; label: string }[] = [
    { value: '', label: 'Todo' },
    { value: 'initiatives', label: 'Proyectos' },
    { value: 'resources', label: 'Recursos' },
    { value: 'courses', label: 'Cursos' },
  ];
  protected readonly kind = signal<Kind>('');
  protected readonly hits = signal<SearchHit[] | null>(null);
  protected readonly total = signal(0);
  protected readonly error = signal('');

  constructor() {
    // Cada cambio de tema o de tipo vuelve a buscar.
    effect(() => {
      const topic = this.topic();
      const kind = this.kind();
      if (!topic) return;
      this.hits.set(null);
      this.tasks.run(() => this.load(topic.query, kind));
    });
  }

  private async load(q: string, type: Kind): Promise<void> {
    try {
      const page = await this.api.search({ q, type: type || null, pageSize: 6 });
      this.hits.set(page.items);
      this.total.set(page.total);
      this.error.set('');
    } catch (error) {
      this.error.set(errorMessage(error));
    }
  }

  protected route(hit: SearchHit): string {
    return DETAIL_ROUTE[hit.type];
  }
}
