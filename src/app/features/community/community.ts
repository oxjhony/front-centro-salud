import { Component, computed, inject, PendingTasks, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Catalogs, InitiativeSummary } from '../../core/models';
import { Icon } from '../../shared/icon';
import { LabelPipe } from '../../shared/labels';
import { Reveal, RevealText } from '../../shared/reveal';
import { termsOfType, TermTags } from '../../shared/taxonomy';
import { VillaFeature } from './villa-feature';

/**
 * Comunidad y territorio: los proyectos comunitarios, los saberes que se comparten, la
 * participación y la salud de los municipios. Los territorios salen de la taxonomía del portal y
 * cada uno lleva a sus proyectos publicados.
 */
@Component({
  selector: 'app-community',
  imports: [RouterLink, Icon, LabelPipe, Reveal, RevealText, TermTags, VillaFeature],
  template: `
    <header class="page-head" appReveal>
      <p class="eyebrow reveal-item">Comunidad y territorio</p>
      <h1><app-reveal-text text="Salud que se construye con la gente" /></h1>
      <p class="lead"><app-reveal-text text="Proyectos comunitarios, saberes del territorio y la salud de Caldas y sus municipios." /></p>
    </header>

    <app-villa-feature />

    <section id="proyectos" aria-labelledby="projects-title">
      <header class="section-head">
        <p class="eyebrow">Proyectos comunitarios</p>
        <h2 id="projects-title">Iniciativas con las comunidades</h2>
      </header>

      <ul class="cards">
        <li class="card">
          <p class="meta">Proyección · Ambiente y Una Sola Salud</p>
          <h3><a routerLink="/comunidad/villa-juanita">Huerta Villa Juanita</a></h3>
          <p>Memoria, siembra, salud mental y relatos de personas mayores.</p>
        </li>
        <li class="card">
          <p class="meta">Proyección · Salud comunitaria</p>
          <h3>Buen Vivir</h3>
          <p>Iniciativa para que la comunidad reconozca y cuente su participación.</p>
          <p class="status">Pendiente: objetivos, territorio y equipo por confirmar.</p>
        </li>
        @for (initiative of initiatives(); track initiative.id) {
          <li class="card">
            <p class="meta">{{ initiative.type | label }}</p>
            <h3><a [routerLink]="['/iniciativas', initiative.id]">{{ initiative.title }}</a></h3>
            <p>{{ initiative.summary }}</p>
            <app-term-tags [terms]="initiative.terms" />
          </li>
        }
      </ul>
      <p><a class="button secondary" routerLink="/iniciativas">Ver todos los proyectos<app-icon name="arrow-right" /></a></p>
    </section>

    <section id="saberes" class="soft-block" aria-labelledby="knowledge-title">
      <header class="section-head">
        <p class="eyebrow">Saberes e interculturalidad</p>
        <h2 id="knowledge-title">Saberes que compartimos</h2>
        <p>Relatos, arte y conocimientos del territorio, para coeditar con las comunidades.</p>
      </header>
      <ul class="info-grid">
        <li>
          <app-icon name="sprout" />
          <h3>Saberes del territorio y cuidado</h3>
          <p>Relatos de pueblos y comunidades sobre el cuidado de la salud, con transcripción y permisos.</p>
        </li>
        <li>
          <app-icon name="heart" />
          <h3>Salud Pública desde el Corazón</h3>
          <p>Creaciones artísticas y reflexivas de estudiantes, docentes y comunidad.</p>
        </li>
        <li>
          <app-icon name="users" />
          <h3>Memoria de mayores</h3>
          <p>Historias de quienes iniciaron los procesos comunitarios, contadas con su autorización.</p>
        </li>
      </ul>
      <p class="status">Pendiente: selección, autoría y permisos de cada relato con las comunidades.</p>
    </section>

    <section id="participacion" class="two-col" aria-labelledby="participation-title">
      <div>
        <p class="eyebrow">Participación y liderazgo</p>
        <h2 id="participation-title">Participar y compartir</h2>
        <p>
          En los talleres con la comunidad se propusieron educación en liderazgo, intercambio de saberes y actividades
          relacionadas con la salud.
        </p>
      </div>
      <aside class="side">
        <h3>¿Quieres participar?</h3>
        <p>El canal, el calendario y las condiciones de participación se acordarán con cada comunidad.</p>
        <p class="status">Pendiente: canal de participación y responsable.</p>
      </aside>
    </section>

    <section id="territorio" aria-labelledby="territory-title">
      <header class="section-head">
        <p class="eyebrow">Salud en Caldas y municipios</p>
        <h2 id="territory-title">Proyectos por territorio</h2>
        <p>Elige un territorio para ver sus proyectos publicados. El observatorio y la vigilancia se suman más adelante.</p>
      </header>
      @if (territories().length) {
        <ul class="chip-list">
          @for (territory of territories(); track territory.id) {
            <li [class.child]="territory.depth > 0">
              <a routerLink="/iniciativas" [queryParams]="{ territorio: territory.id }" fragment="proyectos">
                <app-icon name="map-pin" />{{ territory.name }}
              </a>
            </li>
          }
        </ul>
      } @else {
        <p class="loading" role="status">Cargando territorios…</p>
      }
    </section>
  `,
})
export class Community {
  private readonly api = inject(Api);

  protected readonly catalogs = signal<Catalogs | null>(null);
  protected readonly initiatives = signal<InitiativeSummary[]>([]);
  protected readonly territories = computed(() => termsOfType(this.catalogs()?.terms ?? [], 'TERRITORY'));

  constructor() {
    const tasks = inject(PendingTasks);
    tasks.run(async () => this.catalogs.set(await this.api.catalogs().catch(() => null)));
    tasks.run(async () => {
      try {
        this.initiatives.set((await this.api.publicInitiatives({ q: 'comunidad', pageSize: 4 })).items);
      } catch {
        this.initiatives.set([]);
      }
    });
  }
}
