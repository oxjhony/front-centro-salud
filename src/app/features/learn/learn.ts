import { DatePipe } from '@angular/common';
import { Component, inject, PendingTasks, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { AuthService } from '../../core/auth';
import { PublicResourceSummary } from '../../core/models';
import { Art } from '../../shared/art';
import { Icon } from '../../shared/icon';
import { Reveal, RevealText } from '../../shared/reveal';
import { AULA_VIRTUAL } from '../../shared/site-map';
import { TermTags } from '../../shared/taxonomy';

/**
 * Aprender: la biblioteca y los cursos para cualquier persona y, para quien estudia en la
 * Facultad, el material de Moodle ordenado por tema y el asistente de estudio con IA (la solución
 * que el proyecto propone a la dificultad de encontrar los documentos de estudio).
 */
@Component({
  selector: 'app-learn',
  imports: [RouterLink, DatePipe, Art, Icon, Reveal, RevealText, TermTags],
  template: `
    <section class="topic-hero" appReveal aria-labelledby="learn-title">
      <div>
        <p class="eyebrow reveal-item">Aprender</p>
        <h1 id="learn-title"><app-reveal-text text="Aprende a tu ritmo, con todo a la mano" /></h1>
        <p class="lead">
          <app-reveal-text text="La biblioteca del Centro, los cursos y talleres, y el material de tus clases ordenado por tema, con un asistente de estudio con IA." />
        </p>
      </div>
      <div class="topic-art"><app-art name="learn" /></div>
    </section>

    <!-- Estudiar en la Facultad -->
    <section class="study" aria-labelledby="study-title">
      <header class="section-head">
        <p class="eyebrow">Para estudiantes y docentes</p>
        <h2 id="study-title">Estudiar con el Centro</h2>
        <p>
          El material de Moodle, clasificado por tema y formato para que lo encuentres rápido, y un asistente que responde
          con base en los documentos de tus cursos.
        </p>
      </header>

      <ul class="study-cards">
        @for (item of study; track item.route) {
          <li>
            <span class="study-icon" aria-hidden="true"><app-icon [name]="item.icon" /></span>
            <h3><a [routerLink]="item.route">{{ item.title }}</a></h3>
            <p>{{ item.text }}</p>
          </li>
        }
      </ul>
      @if (!auth.user()) {
        <p class="notice">Para usar estas herramientas ingresa con tu cuenta. <a routerLink="/ingresar">Ingresar</a></p>
      }
    </section>

    <!-- Para todas las personas -->
    <section aria-labelledby="open-title">
      <header class="section-head row">
        <div>
          <p class="eyebrow">Para todas las personas</p>
          <h2 id="open-title">Biblioteca, cursos y aula virtual</h2>
        </div>
      </header>
      <ul class="info-grid links">
        <li>
          <app-icon name="book-open" />
          <h3><a routerLink="/recursos">Biblioteca de recursos</a></h3>
          <p>Guías, informes y conjuntos de datos revisados por el Centro, con su licencia.</p>
        </li>
        <li>
          <app-icon name="graduation-cap" />
          <h3><a routerLink="/cursos">Cursos y talleres</a></h3>
          <p>Cursos, microcursos y diplomados. Cada ficha te lleva al aula o te explica cómo ingresar.</p>
        </li>
        <li>
          <app-icon name="monitor-play" />
          <h3><a [href]="aula" target="_blank" rel="noopener">Aula virtual<span class="visually-hidden"> (se abre en otra pestaña)</span></a></h3>
          <p>Si ya estás inscrito en un curso, entra directo a UCaldas Virtual.</p>
        </li>
      </ul>

      @if (resources().length) {
        <h3 class="group-title">Recién llegados a la biblioteca</h3>
        <ul class="resource-rows">
          @for (resource of resources(); track resource.id) {
            <li>
              <p class="meta">Recurso · {{ resource.publishedAt | date: 'dd/MM/yyyy' }}</p>
              <h3><a [routerLink]="['/recursos', resource.id]">{{ resource.title }}</a></h3>
              <p>{{ resource.description }}</p>
              <app-term-tags [terms]="resource.terms" />
            </li>
          }
        </ul>
      }
    </section>

    <!-- Colecciones en preparación -->
    <section id="laboratorio" class="two-col" aria-labelledby="lab-title">
      <div>
        <p class="eyebrow">Laboratorio y simulación</p>
        <h2 id="lab-title">Aprender haciendo</h2>
        <p>Casos, farmacia simulada y aprendizaje interprofesional para practicar antes de llegar al territorio.</p>
      </div>
      <aside class="side">
        <app-icon name="flask" />
        <p class="status">Pendiente: inventario, acceso y disponibilidad de los entornos de simulación.</p>
      </aside>
    </section>

    <section id="fundamentos" class="two-col" aria-labelledby="basics-title">
      <div>
        <p class="eyebrow">Fundamentos disciplinares</p>
        <h2 id="basics-title">Las bases para aprender salud pública</h2>
        <p>Biología, fisiología, inmunología, microbiología y patología, organizadas como colección.</p>
      </div>
      <aside class="side">
        <app-icon name="microscope" />
        <p class="status">Pendiente: selección de materiales y responsables de cada colección.</p>
      </aside>
    </section>

    <section id="ensenar" class="two-col" aria-labelledby="teach-title">
      <div>
        <p class="eyebrow">Casos y recursos para enseñar</p>
        <h2 id="teach-title">Para preparar clases y talleres</h2>
        <p>
          Material para docentes: casos, presentaciones y actividades. Quien enseña también puede ordenar el material de su
          curso en Moodle desde la herramienta de clasificación.
        </p>
        <p class="actions">
          <a class="button secondary" routerLink="/clasificacion">Clasificar el material de un curso<app-icon name="arrow-right" /></a>
        </p>
      </div>
      <aside class="side">
        <app-icon name="presentation" />
        <p class="status">Pendiente: colección de casos validada por el equipo docente.</p>
      </aside>
    </section>
  `,
})
export class Learn {
  private readonly api = inject(Api);
  protected readonly auth = inject(AuthService);

  protected readonly aula = AULA_VIRTUAL;
  protected readonly resources = signal<PublicResourceSummary[]>([]);

  protected readonly study = [
    {
      icon: 'folder-search',
      title: 'Material de mis cursos',
      text: 'Todo el material de Moodle en un solo lugar, ordenado por tema, semana y formato.',
      route: '/material',
    },
    {
      icon: 'sparkles',
      title: 'Asistente de estudio con IA',
      text: 'Pregunta sobre los documentos de tus cursos y recibe respuestas que citan su fuente.',
      route: '/asistente',
    },
    {
      icon: 'list-checks',
      title: 'Guía de estudio',
      text: 'Una guía de repaso hecha a partir del material, para preparar tus evaluaciones.',
      route: '/guia-ia',
    },
  ];

  constructor() {
    inject(PendingTasks).run(async () => {
      try {
        this.resources.set((await this.api.publicResources({ pageSize: 3 })).items);
      } catch {
        this.resources.set([]);
      }
    });
  }
}
