import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon';
import { Reveal, RevealText } from '../../shared/reveal';
import { SECTIONS } from '../../shared/site-map';
import { People } from './people';

const ABOUT = {
  title: 'Somos el centro que une a la academia, las comunidades y los estudiantes alrededor de la salud pública',
  paragraphs: [
    'Somos el Centro Virtual de Salud Pública de la Facultad de Ciencias para la Salud de la Universidad de Caldas: una plataforma de gestión del conocimiento y oferta formativa para fortalecer la salud pública y el bienestar en los territorios de Caldas y Colombia.',
    'Reunimos en un solo lugar las iniciativas que se desarrollan con las comunidades, los recursos que produce y revisa el equipo docente y los cursos que se ofrecen en el aula virtual, para que cualquier persona pueda encontrarlos, usarlos y compartirlos.',
  ],
};

/** El Centro: quiénes somos, integrantes, cómo trabaja, historia, laboratorio, agenda, colaboraciones y cómo navegar. */
@Component({
  selector: 'app-about',
  imports: [RouterLink, Icon, People, Reveal, RevealText],
  template: `
    <section id="proposito" class="statement" appReveal aria-labelledby="about-title">
      <p class="eyebrow reveal-item">¿Quiénes somos?</p>
      <h1 id="about-title"><app-reveal-text [text]="about.title" /></h1>
    </section>

    <app-people />

    <section class="split about" appReveal aria-labelledby="scope-title">
      <header class="section-head">
        <p class="eyebrow reveal-item">Propósito y alcance</p>
        <h2 id="scope-title"><app-reveal-text text="Conocimiento en salud pública al servicio de los territorios" /></h2>
      </header>

      <div class="about-text">
        @for (paragraph of about.paragraphs; track paragraph) {
          <p><app-reveal-text [text]="paragraph" /></p>
        }
        <p class="actions reveal-item">
          <a class="button" routerLink="/nuestro-equipo">Conoce a nuestro equipo<app-icon name="arrow-right" /></a>
        </p>
      </div>
    </section>

    <section class="pillars" aria-labelledby="pillars-title">
      <h2 id="pillars-title">Cómo trabajamos</h2>
      <div>
        <app-icon name="mountain" />
        <h3>Compromiso territorial</h3>
        <p>Articulación permanente con los municipios de Caldas para atender necesidades reales de salud comunitaria.</p>
      </div>
      <div>
        <app-icon name="shield-check" />
        <h3>Rigor académico</h3>
        <p>Contenidos revisados y validados por el equipo docente de la Facultad de Ciencias para la Salud.</p>
      </div>
      <div>
        <app-icon name="book-open-check" />
        <h3>Acceso abierto</h3>
        <p>Apropiación social del conocimiento para transformar la calidad de vida de las poblaciones.</p>
      </div>
    </section>

    <section class="info-grid-section" aria-label="Más sobre el Centro">
      <ul class="info-grid">
        <li id="historia">
          <app-icon name="calendar" />
          <h3>Historia</h3>
          <p>Cómo nació el Centro y los hitos que lo trajeron hasta aquí.</p>
          <p class="status">Pendiente: hitos y fechas por validar con la Facultad.</p>
        </li>
        <li id="laboratorio">
          <app-icon name="flask" />
          <h3>Laboratorio de Salud Pública</h3>
          <p>El Centro y el laboratorio son entidades relacionadas. Sus recursos de práctica se organizan en Aprender.</p>
          <p><a routerLink="/aprender" fragment="laboratorio">Laboratorio y simulación<app-icon name="arrow-right" /></a></p>
        </li>
        <li id="agenda">
          <app-icon name="calendar" />
          <h3>Actualidad y agenda</h3>
          <p>Noticias y eventos del Centro. Aquí se publicarán únicamente actividades confirmadas.</p>
          <p class="status">Pendiente: no hay eventos confirmados por ahora.</p>
        </li>
        <li id="colaboraciones">
          <app-icon name="link" />
          <h3>Colaboraciones</h3>
          <p>Instituciones y redes con las que el Centro trabaja de manera formal.</p>
          <p class="status">Pendiente: colaboraciones por confirmar antes de publicarse.</p>
        </li>
      </ul>
    </section>

    <section id="como-navegar" aria-labelledby="nav-title">
      <header class="section-head">
        <p class="eyebrow">Cómo navegar</p>
        <h2 id="nav-title">Seis secciones, un mismo conocimiento</h2>
        <p>Un mismo recurso se puede encontrar desde varias rutas. Usa el buscador de arriba o entra por una sección:</p>
      </header>
      <ol class="nav-guide">
        @for (section of sections; track section.id; let index = $index) {
          <li>
            <span class="nav-guide-num" aria-hidden="true">0{{ index + 1 }}</span>
            <app-icon [name]="section.icon" />
            <div>
              <h3><a [routerLink]="section.route">{{ section.label }}</a></h3>
              <p>{{ section.text }}</p>
            </div>
          </li>
        }
      </ol>
    </section>
  `,
})
export class About {
  protected readonly about = ABOUT;
  protected readonly sections = SECTIONS;
}
