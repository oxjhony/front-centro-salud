import { Component } from '@angular/core';
import { Reveal, RevealText } from '../../shared/reveal';

interface Person {
  name: string;
  initials: string;
  role: string;
  detail?: string;
  /** Foto en /public (por ejemplo «/equipo/nombre.webp»). Sin foto se dibuja el retrato con iniciales. */
  photo?: string;
}

/** Integrantes del proyecto. Para sumar a alguien basta con agregarlo aqui. */
const PEOPLE: Person[] = [
  { name: 'Mario Alejandro Bravo Ortiz', initials: 'MB', role: 'Profesor' },
  { name: 'Juan Pablo Pulgarín', initials: 'JP', role: 'Estudiante de Ingeniería de Sistemas', detail: 'Universidad de Caldas' },
  { name: 'Jhony Alejandro Pérez', initials: 'JA', role: 'Estudiante de Ingeniería de Sistemas', detail: 'Universidad de Caldas' },
];

/** Tarjetas de los integrantes, con retrato grande arriba. */
@Component({
  selector: 'app-people',
  imports: [Reveal, RevealText],
  template: `
    <section id="integrantes" class="people-section" appReveal aria-labelledby="people-title">
      <header class="section-head">
        <p class="eyebrow reveal-item">Integrantes</p>
        <h2 id="people-title"><app-reveal-text text="Las personas detrás del proyecto" /></h2>
      </header>

      <ul class="people">
        @for (person of people; track person.name; let index = $index) {
          <li class="reveal-item" [style.--i]="index">
            <div class="portrait" [class.alt]="index % 2 === 1" aria-hidden="true">
              @if (person.photo) {
                <img [src]="person.photo" alt="" loading="lazy" />
              } @else {
                <svg class="relief" viewBox="0 0 320 300" preserveAspectRatio="xMidYMid slice" focusable="false">
                  <path d="M-20 60C60 10 120 110 190 60S300 10 350 70" />
                  <path d="M-20 100C60 50 120 150 190 100S300 50 350 110" />
                  <path d="M-20 140C60 90 120 190 190 140S300 90 350 150" />
                  <path d="M-20 180C60 130 120 230 190 180S300 130 350 190" />
                  <path class="pulse" pathLength="100" d="M-10 252H96l12-22 18 52 20-76 16 58 10-12H330" />
                </svg>
                <span class="initials">{{ person.initials }}</span>
              }
            </div>
            <div class="who">
              <h3>{{ person.name }}</h3>
              <p class="role">{{ person.role }}</p>
              @if (person.detail) {
                <p class="detail">{{ person.detail }}</p>
              }
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    :host {
      display: block;
      margin-block: clamp(56px, 7vw, 96px);
    }

    h2 {
      margin: 10px 0 28px;
    }

    .people {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 24px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      flex-direction: column;
    }

    .portrait {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 16 / 15;
      overflow: hidden;
      border-radius: var(--uc-radio-xl);
      background: radial-gradient(120% 120% at 20% 0%, #0b7a58 0%, var(--uc-verde-principal) 55%, var(--uc-verde-oscuro) 100%);
      transition: border-radius var(--uc-mov-lento) var(--uc-curva);
    }

    .portrait.alt {
      background: radial-gradient(120% 120% at 80% 0%, var(--uc-esmeralda) 0%, #065f46 45%, var(--uc-verde-oscuro) 100%);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .relief {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      fill: none;
      stroke: rgba(167, 243, 208, 0.22);
      stroke-width: 1.5;
    }

    .pulse {
      stroke: var(--uc-dorado-vivo);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 100;
      stroke-dashoffset: 0;
    }

    .initials {
      position: relative;
      color: #fff;
      font-family: var(--uc-fuente-titulos);
      font-size: clamp(4rem, 3rem + 4vw, 6rem);
      font-weight: 900;
      letter-spacing: -0.05em;
      line-height: 1;
      transition: transform var(--uc-mov-lento) var(--uc-curva);
    }

    .who {
      padding: 20px 6px 0;
    }

    h3 {
      margin: 0 0 6px;
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    p {
      margin: 0;
    }

    .role {
      color: var(--uc-esmeralda);
      font-weight: 600;
    }

    .detail {
      color: var(--uc-texto-suave);
    }

    @media (prefers-reduced-motion: no-preference) {
      .reveal.visible .pulse {
        animation: latido 1.8s var(--uc-curva) 0.9s backwards;
      }

      li:hover .initials {
        transform: scale(1.06);
      }

      li:hover .portrait {
        border-radius: var(--uc-radio-xl) var(--uc-radio-xl) 96px var(--uc-radio-xl);
      }

      li:hover .pulse {
        animation: latido 1.4s var(--uc-curva);
      }
    }

    @keyframes latido {
      from {
        stroke-dashoffset: 100;
      }
    }
  `,
})
export class People {
  protected readonly people = PEOPLE;
}
