import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { Icon } from './icon';
import { SECTIONS, sectionOf } from './site-map';
import { SiteLinkView } from './site-link';

/**
 * Navegación principal: las seis secciones del portal, cada una con su panel desplegable.
 * En escritorio es una fila bajo la cabecera; en pantallas pequeñas pasa a la barra inferior, al
 * alcance del pulgar, y cada sección lleva directo a su página.
 *
 * El panel se abre al pulsar (no al pasar el cursor, para no estorbar) y se cierra con Escape,
 * al pulsar fuera, al salir con el teclado o al navegar. El marcador dorado dice en qué sección
 * está la persona.
 */
@Component({
  selector: 'app-main-nav',
  imports: [RouterLink, Icon, SiteLinkView],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeAndFocus()',
    '(focusout)': 'onFocusOut($event)',
  },
  template: `
    <nav class="main-nav" aria-label="Principal">
      <div class="wrap">
        <ul class="main-nav-list">
          @for (section of sections; track section.id) {
            <li [class.open]="open() === section.id">
              <!-- Escritorio: botón que despliega el panel -->
              <button
                type="button"
                class="main-nav-trigger"
                [class.active]="current() === section.id"
                [attr.aria-expanded]="open() === section.id"
                [attr.aria-controls]="'menu-' + section.id"
                [attr.aria-current]="current() === section.id ? 'true' : null"
                (click)="toggle(section.id)"
              >
                <app-icon [name]="section.icon" />
                <span>{{ short(section.label) }}</span>
                <app-icon class="chevron" name="chevron-down" />
              </button>

              <!-- Pantallas pequeñas: enlace directo a la página de la sección -->
              <a
                class="main-nav-link"
                [routerLink]="section.route"
                [class.active]="current() === section.id"
                [attr.aria-current]="current() === section.id ? 'page' : null"
              >
                <app-icon [name]="section.icon" />
                <span>{{ short(section.label) }}</span>
              </a>

              @if (open() === section.id) {
                <div class="mega" [id]="'menu-' + section.id">
                  <div class="wrap mega-inner">
                    <div class="mega-intro">
                      <p class="eyebrow">{{ section.label }}</p>
                      <p>{{ section.text }}</p>
                      <a class="button" [routerLink]="section.route">
                        Ver {{ section.id === 'centro' ? 'el Centro' : 'todo' }}<app-icon name="arrow-right" />
                      </a>
                    </div>
                    @for (group of section.groups; track $index) {
                      <div class="mega-group" [style.--i]="$index">
                        @if (group.title) {
                          <p class="mega-title">{{ group.title }}</p>
                        }
                        <ul>
                          @for (link of group.links; track link.label) {
                            <li><app-site-link [link]="link" /></li>
                          }
                        </ul>
                      </div>
                    }
                  </div>
                </div>
              }
            </li>
          }
        </ul>
      </div>
    </nav>
  `,
})
export class MainNav {
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly sections = SECTIONS;
  protected readonly open = signal<string | null>(null);

  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url.split(/[?#]/)[0] },
  );

  /** Sección de la página actual: lleva el marcador dorado. */
  protected readonly current = computed(() => sectionOf(this.path())?.id ?? null);

  constructor() {
    // Al llegar a otra página el panel ya cumplió su trabajo.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(null));
  }

  protected toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
  }

  /** En la barra inferior no caben los nombres largos. */
  protected short(label: string): string {
    return { 'Temas de salud': 'Temas', 'Investigación y proyectos': 'Proyectos', 'Comunidad y territorio': 'Comunidad' }[label] ?? label;
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.open.set(null);
  }

  /** Escape cierra el panel y devuelve el foco a la sección que lo abrió. */
  protected closeAndFocus(): void {
    const id = this.open();
    if (!id) return;
    this.open.set(null);
    this.host.querySelector<HTMLElement>(`[aria-controls="menu-${id}"]`)?.focus();
  }

  /** Al salir del menú con el teclado, el panel se cierra solo. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.contains(next)) this.open.set(null);
  }
}
