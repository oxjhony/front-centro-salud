import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { Icon } from '../../shared/icon';
import { audienceBySlug, AUDIENCES } from '../../shared/site-map';

/** Ruta por público: lo que más le sirve a cada persona, reunido desde todas las secciones. */
@Component({
  selector: 'app-audience-page',
  imports: [RouterLink, Icon],
  template: `
    @if (audience(); as audience) {
      <header class="page-head">
        <p class="eyebrow">Tu ruta</p>
        <h1>{{ audience.title }}</h1>
        <p class="lead">{{ audience.intro }}</p>
      </header>

      <ul class="route-cards">
        @for (link of audience.links; track link.label; let index = $index) {
          <li [style.--i]="index">
            <span class="route-icon" aria-hidden="true"><app-icon [name]="link.icon" /></span>
            <h2>
              <a [routerLink]="link.route" [fragment]="link.fragment">{{ link.label }}</a>
            </h2>
            <p>{{ link.text }}</p>
            @if (link.session && !auth.user()) {
              <p class="needs-session-note"><app-icon name="log-in" />Necesitas ingresar</p>
            }
          </li>
        }
      </ul>

      <nav class="other-routes" aria-label="Otras rutas">
        <p>Otras rutas:</p>
        <ul class="chip-list">
          @for (other of others(); track other.slug) {
            <li><a [routerLink]="['/ruta', other.slug]">{{ other.title }}</a></li>
          }
        </ul>
      </nav>
    } @else {
      <div class="empty">
        <p><strong>No encontramos esa ruta.</strong></p>
        <p>Elige una de las rutas por público desde el inicio.</p>
        <a class="button" routerLink="/">Ir al inicio</a>
      </div>
    }
  `,
})
export class AudiencePage {
  protected readonly auth = inject(AuthService);

  /** Del segmento `:slug` de la ruta. */
  readonly slug = input.required<string>();

  protected readonly audience = computed(() => audienceBySlug(this.slug()));
  protected readonly others = computed(() => AUDIENCES.filter((audience) => audience.slug !== this.slug()));
}
