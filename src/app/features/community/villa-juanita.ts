import { Component, ElementRef, signal, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Art } from '../../shared/art';
import { Icon } from '../../shared/icon';

type Tab = 'saberes' | 'memoria' | 'participar';

/**
 * Ficha de la Huerta Villa Juanita: portada ilustrada, pestañas (saberes, memoria y participar)
 * y un recuadro con lo que se sabe del proyecto. Las pestañas siguen el patrón de WAI-ARIA:
 * flechas, Inicio y Fin.
 */
@Component({
  selector: 'app-villa-juanita',
  imports: [RouterLink, Art, Icon],
  template: `
    <header class="page-head">
      <p class="eyebrow">Proyecto comunitario</p>
      <h1>Huerta Villa Juanita</h1>
      <p class="lead">Una historia de tierra, memoria y saberes compartidos.</p>
      <ul class="tags">
        <li>Siembra</li>
        <li>Personas mayores</li>
        <li>Salud mental</li>
        <li>Ambiente</li>
      </ul>
    </header>

    <figure class="cover">
      <app-art name="garden" />
      <figcaption>Ilustración de muestra · Fotografías comunitarias pendientes de autorización</figcaption>
    </figure>

    <section class="two-col" aria-labelledby="villa-story">
      <div>
        <p class="eyebrow">Lo que la comunidad quiere mostrar</p>
        <h2 id="villa-story">Cómo empezamos y qué hemos aprendido</h2>
        <p>
          Los aportes de Villa Juanita proponen visibilizar el inicio de la huerta, sus procesos y las fotografías de quienes
          participaron. También piden contenidos sobre salud mental y relatos de las personas mayores.
        </p>

        <div class="page-tabs" role="tablist" aria-label="Contenido de Villa Juanita">
          @for (item of tabs; track item.id; let index = $index) {
            <button
              #tabButton
              type="button"
              role="tab"
              [id]="'tab-' + item.id"
              aria-controls="villa-panel"
              [attr.aria-selected]="tab() === item.id"
              [tabIndex]="tab() === item.id ? 0 : -1"
              (click)="tab.set(item.id)"
              (keydown)="onKey($event, index)"
            >
              <app-icon [name]="item.icon" />{{ item.label }}
            </button>
          }
        </div>

        <div class="tab-panel" id="villa-panel" role="tabpanel" [attr.aria-labelledby]="'tab-' + tab()" tabindex="0">
          @switch (tab()) {
            @case ('saberes') {
              <h3>Saberes que compartimos</h3>
              <p>Siembra, cuidado de la tierra, semillas y aprendizajes para una buena cosecha: temas expresados por la comunidad.</p>
              <ul class="info-grid">
                @for (title of ['Cuándo y cómo sembrar', 'Cuidado y manejo de la tierra', 'Semillas para nuestra huerta']; track title) {
                  <li>
                    <app-icon name="sprout" />
                    <h4>{{ title }}</h4>
                    <p>Guía comunitaria para construir con la comunidad.</p>
                  </li>
                }
              </ul>
              <p class="status">Pendiente: autoría y revisión de cada guía.</p>
            }
            @case ('memoria') {
              <h3>La historia también se cultiva</h3>
              <p>La comunidad propone contar cómo empezó la huerta y recuperar anécdotas de las personas mayores sobre la tierra.</p>
              <ul class="info-grid">
                @for (title of ['Cómo empezó nuestra huerta', 'Las voces de quienes la iniciaron']; track title) {
                  <li>
                    <app-icon name="users" />
                    <h4>{{ title }}</h4>
                    <p>Fotografías, fechas y testimonios por seleccionar y autorizar con la comunidad.</p>
                  </li>
                }
              </ul>
            }
            @case ('participar') {
              <h3>Participar y compartir</h3>
              <p>En el taller se propusieron educación en liderazgo, intercambio de saberes y actividades relacionadas con la salud.</p>
              <p class="status">Pendiente: canal, calendario, responsable y condiciones de participación.</p>
            }
          }
        </div>
      </div>

      <aside class="side">
        <h3>Acerca del proyecto</h3>
        <dl>
          <dt>Ubicación y dirección</dt>
          <dd>Pendientes de confirmación.</dd>
          <dt>Equipo y contacto</dt>
          <dd>Pendientes de autorización.</dd>
          <dt>Próximas actividades</dt>
          <dd>Calendario por confirmar.</dd>
          <dt>Fuente de la propuesta</dt>
          <dd>Aportes de la comunidad de Villa Juanita en los talleres del Centro.</dd>
        </dl>
        <p class="status">Esta ficha organiza una propuesta; no confirma servicios ni convocatorias.</p>
        <ul class="side-links">
          <li><a routerLink="/temas/ambiente-y-una-sola-salud">Ambiente y Una Sola Salud<app-icon name="arrow-right" /></a></li>
          <li><a routerLink="/temas/salud-mental">Salud mental<app-icon name="arrow-right" /></a></li>
        </ul>
      </aside>
    </section>
  `,
})
export class VillaJuanita {
  protected readonly tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'saberes', label: 'Saberes', icon: 'sprout' },
    { id: 'memoria', label: 'Memoria', icon: 'users' },
    { id: 'participar', label: 'Participar', icon: 'heart' },
  ];
  protected readonly tab = signal<Tab>('saberes');
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  /** Flechas para moverse entre pestañas; Inicio y Fin van a los extremos. */
  protected onKey(event: KeyboardEvent, index: number): void {
    const last = this.tabs.length - 1;
    const next =
      event.key === 'ArrowRight' ? (index + 1) % this.tabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + this.tabs.length) % this.tabs.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    this.tab.set(this.tabs[next].id);
    this.buttons()[next]?.nativeElement.focus();
  }
}
