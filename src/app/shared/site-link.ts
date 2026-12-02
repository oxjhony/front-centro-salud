import { Component, input } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { Icon } from './icon';
import { SiteLink } from './site-map';

/**
 * Un destino del mapa del sitio como enlace: interno (con ancla opcional) o externo, que avisa que
 * se abre en otra pestaña. El anfitrión no ocupa caja: los estilos se aplican al `<a>`.
 */
@Component({
  selector: 'app-site-link',
  imports: [RouterLink, RouterLinkActive, Icon],
  host: { style: 'display: contents' },
  template: `
    @if (link().href; as href) {
      <a [href]="href" target="_blank" rel="noopener" [class]="cls()">
        <ng-content />{{ link().label }}<span class="visually-hidden"> (se abre en otra pestaña)</span
        ><app-icon name="arrow-up-right" />
      </a>
    } @else {
      <a
        [routerLink]="link().route"
        [fragment]="link().fragment"
        [class]="cls()"
        routerLinkActive="active"
        [routerLinkActiveOptions]="activeOptions"
        ariaCurrentWhenActive="page"
      >
        <ng-content />{{ link().label }}
        @if (link().session) {
          <span class="needs-session" title="Necesitas ingresar"><app-icon name="log-in" /><span class="visually-hidden"> (con sesión)</span></span>
        }
      </a>
    }
  `,
})
export class SiteLinkView {
  readonly link = input.required<SiteLink>();
  readonly cls = input('');

  /** Varios destinos comparten página y cambian de ancla: solo se marca el que coincide del todo. */
  protected readonly activeOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'exact',
  };
}
