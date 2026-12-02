import { afterNextRender, Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Art } from './art';
import { Icon } from './icon';
import { ArtName } from './site-map';

/** Cada cuanto avanza sola la diapositiva. */
const SLIDE_MS = 7000;

interface Slide {
  eyebrow: string;
  /** Titular; la parte en `em` va en dorado. */
  title: string;
  em: string;
  lead: string;
  art: ArtName;
  cta: { label: string; route: string };
  alt?: { label: string; route: string };
}

/** Lo que la portada destaca, en el orden de la propuesta: el portal, los temas, aprender y el territorio. */
const SLIDES: Slide[] = [
  {
    eyebrow: 'Desde el territorio hacia el conocimiento',
    title: 'Salud pública',
    em: 'para todos',
    lead: 'Un espacio para aprender, compartir saberes y conocer el trabajo con nuestras comunidades de Caldas.',
    art: 'community',
    cta: { label: 'Explorar temas de salud', route: '/temas' },
    alt: { label: 'Conocer proyectos comunitarios', route: '/comunidad' },
  },
  {
    eyebrow: 'Temas de salud',
    title: 'Información para la',
    em: 'vida cotidiana',
    lead: 'Salud mental, familia y etapas de vida, cuidados, medicamentos, ambiente y más: explora por interés o por etapa de vida.',
    art: 'mental',
    cta: { label: 'Ver todos los temas', route: '/temas' },
    alt: { label: 'Elegir mi ruta', route: '/ruta/comunidad-y-familias' },
  },
  {
    eyebrow: 'Aprender',
    title: 'Estudia con',
    em: 'todo a la mano',
    lead: 'La biblioteca del Centro, los cursos y el material de clase ordenado por tema, con un asistente de estudio con IA.',
    art: 'learn',
    cta: { label: 'Ir a Aprender', route: '/aprender' },
    alt: { label: 'Soy estudiante', route: '/ruta/estudiantes' },
  },
  {
    eyebrow: 'Voces del territorio',
    title: 'Huerta',
    em: 'Villa Juanita',
    lead: 'Sembrar, compartir saberes y recordar cómo empezó nuestra huerta.',
    art: 'garden',
    cta: { label: 'Conocer el proyecto', route: '/comunidad/villa-juanita' },
    alt: { label: 'Comunidad y territorio', route: '/comunidad' },
  },
];

/**
 * Carrusel de bienvenida a todo el ancho, con una ilustración por diapositiva, y la acción
 * principal, buscar, que no se mueve. Solo abre la portada.
 */
@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink, FormsModule, Art, Icon],
  template: `
    <section class="hero on-dark" [class.paused]="paused()" aria-roledescription="carrusel" aria-label="Destacados del portal">
      <div class="hero-marks" aria-hidden="true"><span></span><span></span><span></span></div>

      <div class="hero-viewport" [attr.aria-live]="playing() ? 'off' : 'polite'">
        <div class="hero-track" [style.transform]="'translateX(-' + slide() * 100 + '%)'">
          @for (item of slides; track item.art; let index = $index) {
            <div
              class="hero-slide"
              role="group"
              aria-roledescription="diapositiva"
              [attr.aria-label]="index + 1 + ' de ' + slideCount"
              [class.active]="slide() === index"
              [attr.inert]="slide() === index ? null : ''"
            >
              <div class="wrap hero-grid">
                <div class="hero-text">
                  <p class="eyebrow">{{ item.eyebrow }}</p>
                  @if (main() && index === 0) {
                    <h1>{{ item.title }} <em>{{ item.em }}</em></h1>
                  } @else {
                    <h2 class="hero-title">{{ item.title }} <em>{{ item.em }}</em></h2>
                  }
                  <p class="lead">{{ item.lead }}</p>
                  <p class="hero-actions">
                    <a class="hero-cta" [routerLink]="item.cta.route">{{ item.cta.label }}<app-icon name="arrow-right" /></a>
                    @if (item.alt; as alt) {
                      <a class="hero-cta ghost" [routerLink]="alt.route">{{ alt.label }}</a>
                    }
                  </p>
                </div>
                <div class="hero-art">
                  <app-art [name]="item.art" />
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="wrap hero-foot">
        <div>
          <form class="search-hero" role="search" (ngSubmit)="search()">
            <label for="hero-q">¿Qué te gustaría encontrar?</label>
            <div class="search-hero-box">
              <app-icon name="search" />
              <input id="hero-q" name="q" type="search" placeholder="Ej.: salud mental, huerta, autocuidado" [(ngModel)]="query" />
              <button type="submit">Buscar</button>
            </div>
          </form>

          <p class="suggestions">
            <span>Prueba con:</span>
            @for (suggestion of suggestions; track suggestion) {
              <a routerLink="/buscar" [queryParams]="{ q: suggestion }">{{ suggestion }}</a>
            }
          </p>
        </div>

        <div class="hero-controls">
          <button type="button" aria-label="Diapositiva anterior" (click)="go(slide() - 1)"><app-icon name="chevron-left" /></button>
          <ol class="hero-dots">
            @for (dot of dots; track dot) {
              <li>
                <button
                  type="button"
                  [attr.aria-label]="'Ir a la diapositiva ' + (dot + 1)"
                  [attr.aria-current]="slide() === dot ? 'true' : null"
                  (click)="go(dot)"
                ></button>
              </li>
            }
          </ol>
          <button type="button" aria-label="Diapositiva siguiente" (click)="go(slide() + 1)"><app-icon name="chevron-right" /></button>
          <button
            type="button"
            [attr.aria-label]="paused() ? 'Reanudar el carrusel y las animaciones' : 'Pausar el carrusel y las animaciones'"
            (click)="paused.set(!paused())"
          >
            <app-icon [name]="paused() ? 'play' : 'pause'" />
          </button>
        </div>
      </div>
    </section>
  `,
})
export class HeroSlider {
  private readonly router = inject(Router);

  /** En la portada el titular de la primera diapositiva es el h1 de la pagina. */
  readonly main = input(false);

  protected readonly slides = SLIDES;
  protected readonly slideCount = SLIDES.length;
  protected readonly dots = Array.from({ length: this.slideCount }, (_, index) => index);
  protected readonly slide = signal(0);
  /** El boton de pausa (WCAG 2.2.2) detiene el carrusel y tambien el movimiento de las ilustraciones. */
  protected readonly paused = signal(false);
  protected readonly playing = computed(() => !this.paused());
  protected readonly suggestions = ['Salud mental', 'Vacunación', 'Huerta'];
  protected query = '';

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    // Avanza solo, y solo en el navegador. Con «reducir movimiento» las diapositivas cambian sin deslizarse.
    afterNextRender(() => this.restart());
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** Va a una diapositiva (con vuelta al principio y al final) y reinicia la espera. */
  protected go(index: number): void {
    this.slide.set((index + this.slideCount) % this.slideCount);
    this.restart();
  }

  private restart(): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.playing()) this.slide.update((current) => (current + 1) % this.slideCount);
    }, SLIDE_MS);
  }

  protected search(): void {
    void this.router.navigate(['/buscar'], { queryParams: { q: this.query.trim() || null } });
  }
}
