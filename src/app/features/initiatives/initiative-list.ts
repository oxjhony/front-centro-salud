import { Component, inject, PendingTasks, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Api, errorMessage } from '../../core/api';
import { Catalogs, InitiativeSummary, Page } from '../../core/models';
import { Icon } from '../../shared/icon';
import { LabelPipe } from '../../shared/labels';
import { Pager } from '../../shared/pager';
import { Reveal, RevealText } from '../../shared/reveal';
import { termsOfType, TermTags } from '../../shared/taxonomy';

/**
 * Investigación y proyectos (recorrido R1 "Descubrir conocimiento"): buscar y filtrar las
 * iniciativas publicadas, y cómo circulan sus resultados y cómo colaborar.
 */
@Component({
  selector: 'app-initiative-list',
  imports: [FormsModule, RouterLink, Icon, LabelPipe, Pager, Reveal, RevealText, TermTags],
  template: `
    <header class="page-head" appReveal>
      <p class="eyebrow reveal-item">Conectar capacidades y conocimiento</p>
      <h1><app-reveal-text text="Investigación y proyectos" /></h1>
      <p class="lead">
        <app-reveal-text text="Conoce qué se investiga, cómo se trabaja con las comunidades y qué oportunidades hay para colaborar." />
      </p>
      <ul class="chip-list reveal-item">
        <li><a routerLink="." fragment="produccion"><app-icon name="file-text" />Producción científica</a></li>
        <li><a routerLink="." fragment="resultados"><app-icon name="users" />Resultados para la comunidad</a></li>
        <li><a routerLink="." fragment="colaborar"><app-icon name="lightbulb" />Grupos, semilleros y oportunidades</a></li>
      </ul>
    </header>

    <section id="proyectos" aria-labelledby="projects-title">
    <h2 id="projects-title">Explora los proyectos</h2>

    <form class="filters" role="search" (ngSubmit)="apply()">
      <div class="field">
        <label for="q">Buscar</label>
        <input id="q" name="q" type="search" [(ngModel)]="filters.q" />
      </div>
      <div class="field">
        <label for="tema">Tema</label>
        <select id="tema" name="tema" [(ngModel)]="filters.themeId">
          <option value="">Todos</option>
          @for (theme of options('THEME'); track theme.id) {
            <option [value]="theme.id">{{ theme.name }}</option>
          }
        </select>
      </div>
      <div class="field">
        <label for="territorio">Territorio</label>
        <select id="territorio" name="territorio" [(ngModel)]="filters.territoryId">
          <option value="">Todos</option>
          @for (territory of options('TERRITORY'); track territory.id) {
            <option [value]="territory.id">{{ territory.depth ? '— ' : '' }}{{ territory.name }}</option>
          }
        </select>
      </div>
      <div class="field">
        <label for="tipo">Tipo</label>
        <select id="tipo" name="tipo" [(ngModel)]="filters.type">
          <option value="">Todos</option>
          @for (type of catalogs()?.initiativeTypes; track type) {
            <option [value]="type">{{ type | label }}</option>
          }
        </select>
      </div>
      <div class="filter-actions">
        <button type="submit">Buscar</button>
        <button type="button" class="secondary" [class.beacon]="result()?.total === 0" (click)="clear()">Limpiar</button>
      </div>
    </form>

    @if (error()) {
      <p class="notice error" role="alert">{{ error() }}</p>
    } @else if (result(); as page) {
      <p class="meta" aria-live="polite">
        {{ page.total }} {{ page.total === 1 ? 'iniciativa publicada' : 'iniciativas publicadas' }}
      </p>

      @if (page.total === 0) {
        <div class="empty">
          <p><strong>No encontramos iniciativas con esos criterios.</strong></p>
          <p>Prueba con otras palabras o quita algún filtro con el botón «Limpiar».</p>
        </div>
      } @else {
        <ul class="cards">
          @for (initiative of page.items; track initiative.id) {
            <li class="card">
              <h3><a [routerLink]="['/iniciativas', initiative.id]">{{ initiative.title }}</a></h3>
              <p class="meta">{{ initiative.type | label }}</p>
              <p>{{ initiative.summary }}</p>
              <app-term-tags [terms]="initiative.terms" />
            </li>
          }
        </ul>
        <app-pager [page]="page" />
      }
    } @else {
      <p class="loading" role="status">Cargando iniciativas…</p>
    }
    </section>

    <section id="resultados" class="soft-block two-col" aria-labelledby="results-title">
      <div>
        <p class="eyebrow">Resultados que circulan</p>
        <h2 id="results-title">Del conocimiento a la comunidad</h2>
        <p>
          Cada proyecto puede acompañar sus artículos y tesis con infografías, cartillas y resúmenes para la toma de
          decisiones. Los documentos originales conservan su fuente institucional.
        </p>
        <p class="actions"><a class="button secondary" routerLink="/recursos">Ver recursos publicados<app-icon name="arrow-right" /></a></p>
      </div>
      <aside class="side" id="colaborar">
        <h3>¿Quieres colaborar?</h3>
        <p>Semilleros, banco de ideas y vínculos interprofesionales. La participación depende de oportunidades y responsables confirmados.</p>
        <p class="status">Pendiente: convocatorias y canales de contacto.</p>
        <a routerLink="/orientacion" fragment="contacto">Escríbenos<app-icon name="arrow-right" /></a>
      </aside>
    </section>

    <section id="produccion" class="two-col" aria-labelledby="production-title">
      <div>
        <p class="eyebrow">Producción científica</p>
        <h2 id="production-title">Artículos, tesis, libros y capítulos</h2>
        <p>La colección enlazará cada producto desde su fuente institucional, sin duplicar los archivos de la biblioteca.</p>
      </div>
      <aside class="side">
        <app-icon name="file-text" />
        <p class="status">Pendiente: inventario de documentos y enlaces.</p>
      </aside>
    </section>
  `,
})
export class InitiativeList {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly tasks = inject(PendingTasks);

  protected readonly catalogs = signal<Catalogs | null>(null);
  protected readonly result = signal<Page<InitiativeSummary> | null>(null);
  protected readonly error = signal('');
  protected filters = { q: '', themeId: '', territoryId: '', type: '' };

  constructor() {
    this.tasks.run(async () => this.catalogs.set(await this.api.catalogs().catch(() => null)));

    // Los filtros viven en la URL: la busqueda se puede compartir y el servidor la renderiza.
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.filters = {
        q: params.get('q') ?? '',
        themeId: params.get('tema') ?? '',
        territoryId: params.get('territorio') ?? '',
        type: params.get('tipo') ?? '',
      };
      this.tasks.run(() => this.load(Number(params.get('pagina')) || 1));
    });
  }

  protected options(type: 'THEME' | 'TERRITORY') {
    return termsOfType(this.catalogs()?.terms ?? [], type);
  }

  private async load(page: number): Promise<void> {
    try {
      this.result.set(
        await this.api.publicInitiatives({
          q: this.filters.q,
          themeId: this.filters.themeId,
          territoryId: this.filters.territoryId,
          type: this.filters.type,
          page,
        }),
      );
      this.error.set('');
    } catch (error) {
      this.error.set(errorMessage(error));
    }
  }

  protected apply(): void {
    void this.router.navigate([], {
      queryParams: {
        q: this.filters.q || null,
        tema: this.filters.themeId || null,
        territorio: this.filters.territoryId || null,
        tipo: this.filters.type || null,
        pagina: null,
      },
    });
  }

  protected clear(): void {
    void this.router.navigate([], { queryParams: {} });
  }
}
