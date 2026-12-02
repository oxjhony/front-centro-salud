import { Component, computed, input, output, signal } from '@angular/core';
import { QuizQuestion, GuideSource } from '../../core/models';
import { Icon } from '../../shared/icon';

const LETTERS = ['A', 'B', 'C', 'D'];
let nextUid = 1;

/** Qué cambió dentro del repaso: la conversación lo usa para mantener a la vista lo que importa. */
export type QuizMove = 'question' | 'feedback' | 'result';

/**
 * Repaso interactivo del modo «Ponme a prueba»: una pregunta a la vez, el estudiante elige una opción,
 * la comprueba y la guía le explica por qué acertó o por qué no. Al final muestra cuántas acertó.
 */
@Component({
  selector: 'app-quiz-card',
  imports: [Icon],
  template: `
    <section class="quiz" [attr.aria-label]="'Repaso de ' + topic()">
      <header class="head">
        <span class="badge"><app-icon name="list-checks" />Repaso</span>
        <ol class="steps" aria-hidden="true">
          @for (q of questions(); track $index; let i = $index) {
            <li [class.now]="!finished() && i === index()" [class.ok]="results()[i] === true" [class.bad]="results()[i] === false"></li>
          }
        </ol>
        <span class="count">
          @if (finished()) {
            Resultado
          } @else {
            Pregunta {{ index() + 1 }} de {{ questions().length }}
          }
        </span>
      </header>

      @if (!finished()) {
        <form (submit)="submit($event)" class="body" [class.checked]="checked()">
          <fieldset>
            <legend class="question">{{ current().question }}</legend>
            <div class="options" role="radiogroup">
              @for (option of current().options; track $index; let i = $index) {
                <label
                  class="option"
                  [class.picked]="picked() === i"
                  [class.right]="checked() && i === current().correct"
                  [class.wrong]="checked() && picked() === i && i !== current().correct"
                  [class.faded]="checked() && i !== current().correct && i !== picked()"
                >
                  <input
                    type="radio"
                    [name]="group + '-' + index()"
                    [value]="i"
                    [checked]="picked() === i"
                    [disabled]="checked()"
                    (change)="pick(i)"
                  />
                  <span class="letter" aria-hidden="true">
                    @if (checked() && i === current().correct) {
                      <app-icon name="check" />
                    } @else if (checked() && picked() === i) {
                      <app-icon name="x" />
                    } @else {
                      {{ letters[i] }}
                    }
                  </span>
                  <span class="text">
                    {{ option.text }}
                    @if (checked() && i === current().correct) {
                      <span class="visually-hidden"> (respuesta correcta)</span>
                    } @else if (checked() && picked() === i) {
                      <span class="visually-hidden"> (tu respuesta, incorrecta)</span>
                    }
                  </span>
                </label>
              }
            </div>
          </fieldset>

          <div class="live" aria-live="polite">
            @if (checked()) {
              <div class="feedback" [class.good]="isRight()" [class.bad]="!isRight()">
                <p class="verdict">
                  <span class="icon-wrap"><app-icon [name]="isRight() ? 'check' : 'x'" /></span>
                  <strong>{{ isRight() ? '¡Correcto!' : 'No es esa' }}</strong>
                </p>
                <p class="why">{{ chosenWhy() }}</p>
                @if (!isRight()) {
                  <p class="why correct-why">
                    <strong>La respuesta correcta es la {{ letters[current().correct] }}.</strong>
                    {{ current().options[current().correct].why }}
                  </p>
                }
                @if (sourceTitle(); as title) {
                  <p class="from">Fuente: «{{ title }}»</p>
                }
              </div>
            }
          </div>

          <div class="actions">
            <button type="submit" class="send" [disabled]="!checked() && picked() === null">
              @if (!checked()) {
                <span>Comprobar</span><app-icon name="check" />
              } @else if (isLast()) {
                <span>Ver mi resultado</span><app-icon name="arrow-right" />
              } @else {
                <span>Siguiente pregunta</span><app-icon name="arrow-right" />
              }
            </button>
          </div>
        </form>
      } @else {
        <div class="result" aria-live="polite">
          <div class="score" [style.--p]="okCount() / questions().length">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle class="track" cx="50" cy="50" r="44" />
              <circle class="arc" cx="50" cy="50" r="44" pathLength="1" />
            </svg>
            <span class="num"><strong>{{ okCount() }}</strong> de {{ questions().length }}</span>
          </div>
          <div class="result-text">
            <h3>{{ verdict().title }}</h3>
            <p>{{ verdict().text }}</p>
          </div>
          <ol class="recap">
            @for (q of questions(); track $index; let i = $index) {
              <li [class.ok]="results()[i]" [class.bad]="!results()[i]">
                <span class="mark" aria-hidden="true"><app-icon [name]="results()[i] ? 'check' : 'x'" /></span>
                <span>
                  <span class="visually-hidden">{{ results()[i] ? 'Acertaste: ' : 'Fallaste: ' }}</span>
                  {{ q.question }}
                  @if (!results()[i]) {
                    <em>Correcta: {{ q.options[q.correct].text }}</em>
                  }
                </span>
              </li>
            }
          </ol>
          <div class="actions">
            <button type="button" class="send" (click)="again.emit()"><span>Practicar con otras preguntas</span><app-icon name="rotate-ccw" /></button>
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .quiz {
      display: grid;
      gap: 16px;
      min-width: min(560px, 100%);
    }

    /* ---------------------------------------------------------------- Encabezado */
    .head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 12px 3px 8px;
      border-radius: var(--uc-radio-pill);
      background-color: var(--uc-dorado-suave);
      color: var(--uc-dorado-texto);
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;

      .icon {
        width: 16px;
        height: 16px;
      }
    }

    .steps {
      display: flex;
      flex: 1 1 auto;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;

      li {
        flex: 1 1 0;
        max-width: 64px;
        height: 8px;
        border-radius: var(--uc-radio-pill);
        background-color: var(--uc-borde);
        transition: background-color var(--uc-mov-medio) var(--uc-curva);

        &.now {
          background-color: var(--uc-dorado-vivo);
        }

        &.ok {
          background-color: var(--uc-exito);
        }

        &.bad {
          background-color: var(--uc-peligro);
        }
      }
    }

    .count {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--uc-texto-suave);
    }

    /* ------------------------------------------------------------------ Pregunta */
    .body {
      display: grid;
      gap: 16px;
    }

    fieldset {
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }

    .question {
      float: left;
      width: 100%;
      margin: 0 0 14px;
      padding: 0;
      font-family: var(--uc-fuente-titulos);
      font-size: 1.15rem;
      font-weight: 700;
      line-height: 1.4;
      color: var(--uc-verde-principal);
    }

    .options {
      clear: both;
      display: grid;
      gap: 10px;
    }

    .option {
      position: relative;
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 14px;
      min-height: 56px;
      padding: 12px 16px;
      border: 1.5px solid var(--uc-borde-firme);
      border-radius: var(--uc-radio);
      background-color: var(--uc-superficie);
      color: var(--uc-texto);
      line-height: 1.45;
      cursor: pointer;
      transition:
        border-color var(--uc-mov-medio) var(--uc-curva),
        background-color var(--uc-mov-medio) var(--uc-curva),
        opacity var(--uc-mov-medio) var(--uc-curva);

      input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
      }

      &:hover {
        border-color: var(--uc-esmeralda);
        background-color: var(--uc-menta-suave);
      }

      &:has(input:focus-visible) {
        outline: 3px solid var(--uc-foco);
        outline-offset: 2px;
      }

      &.picked {
        border-color: var(--uc-verde-principal);
        background-color: var(--uc-menta-suave);
        box-shadow: inset 0 -3px 0 var(--uc-dorado-vivo);
      }

      &.right {
        border-color: var(--uc-exito);
        background-color: var(--uc-exito-suave);
        box-shadow: none;
        color: var(--uc-exito-texto);
      }

      &.wrong {
        border-color: var(--uc-peligro);
        background-color: var(--uc-peligro-suave);
        box-shadow: none;
        color: var(--uc-peligro-texto);
      }

      &.faded {
        opacity: 0.6;
      }
    }

    .checked .option {
      cursor: default;

      &:not(.right, .wrong):hover {
        border-color: var(--uc-borde-firme);
        background-color: var(--uc-superficie);
      }
    }

    .letter {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background-color: var(--uc-menta-tint);
      color: var(--uc-verde-principal);
      font-weight: 800;
      transition:
        background-color var(--uc-mov-medio) var(--uc-curva),
        color var(--uc-mov-medio) var(--uc-curva);

      .icon {
        width: 18px;
        height: 18px;
        stroke-width: 3;
      }
    }

    .picked .letter {
      background-color: var(--uc-verde-principal);
      color: #ffffff;
    }

    .right .letter {
      background-color: var(--uc-exito);
      color: #ffffff;
    }

    .wrong .letter {
      background-color: var(--uc-peligro);
      color: #ffffff;
    }

    /* ---------------------------------------------------------------- Explicación */
    .live:empty {
      display: none;
    }

    .feedback {
      display: grid;
      gap: 8px;
      padding: 14px 18px;
      border: 1.5px solid;
      border-radius: var(--uc-radio);

      p {
        margin: 0;
        line-height: 1.55;
      }

      &.good {
        border-color: var(--uc-exito-borde);
        background-color: var(--uc-exito-suave);
        color: var(--uc-exito-texto);
      }

      &.bad {
        border-color: var(--uc-peligro-borde);
        background-color: var(--uc-peligro-suave);
        color: var(--uc-peligro-texto);
      }
    }

    .verdict {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.05rem;
    }

    .icon-wrap {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      color: #ffffff;

      .icon {
        width: 16px;
        height: 16px;
        stroke-width: 3;
      }
    }

    .good .icon-wrap {
      background-color: var(--uc-exito);
    }

    .bad .icon-wrap {
      background-color: var(--uc-peligro);
    }

    .correct-why {
      padding-top: 8px;
      border-top: 1px solid var(--uc-peligro-borde);
    }

    .from {
      font-size: 0.85rem;
      font-weight: 700;
      opacity: 0.85;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
    }

    /* ------------------------------------------------------------------ Resultado */
    .result {
      display: grid;
      gap: 18px;
      justify-items: center;
      text-align: center;
    }

    .score {
      position: relative;
      width: 132px;
      height: 132px;

      svg {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }

      circle {
        fill: none;
        stroke-width: 9;
        stroke-linecap: round;
      }

      .track {
        stroke: var(--uc-borde);
      }

      .arc {
        stroke: var(--uc-exito);
        stroke-dasharray: 1;
        stroke-dashoffset: calc(1 - var(--p, 0));
      }

      .num {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--uc-texto-suave);

        strong {
          font-family: var(--uc-fuente-titulos);
          font-size: 2.2rem;
          line-height: 1;
          color: var(--uc-verde-principal);
        }
      }
    }

    .result-text h3 {
      margin: 0 0 4px;
      font-size: 1.25rem;
      color: var(--uc-verde-principal);
    }

    .result-text p {
      margin: 0;
      max-width: 46ch;
      color: var(--uc-texto-suave);
    }

    .recap {
      display: grid;
      gap: 8px;
      width: 100%;
      margin: 0;
      padding: 0;
      list-style: none;
      text-align: left;

      li {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 12px;
        align-items: start;
        padding: 10px 14px;
        border: 1px solid var(--uc-borde);
        border-radius: var(--uc-radio);
        line-height: 1.45;
      }

      em {
        display: block;
        margin-top: 2px;
        font-size: 0.9rem;
        font-style: normal;
        font-weight: 700;
        color: var(--uc-exito-texto);
      }
    }

    .mark {
      display: grid;
      place-items: center;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      color: #ffffff;

      .icon {
        width: 14px;
        height: 14px;
        stroke-width: 3;
      }
    }

    .recap .ok .mark {
      background-color: var(--uc-exito);
    }

    .recap .bad .mark {
      background-color: var(--uc-peligro);
    }

    @media (max-width: 600px) {
      .option {
        padding: 10px 12px;
        gap: 10px;
      }
    }

    /* --------------------------------------------------------------- Movimiento */
    @media (prefers-reduced-motion: no-preference) {
      .body {
        animation: rise var(--uc-mov-lento) var(--uc-curva) both;
      }

      .feedback {
        animation: rise var(--uc-mov-lento) var(--uc-curva) both;
      }

      .letter .icon {
        animation: pop var(--uc-mov-lento) var(--uc-curva-rebote) both;
      }

      .icon-wrap {
        animation: pop var(--uc-mov-lento) var(--uc-curva-rebote) both;
      }

      .wrong {
        animation: shake 360ms ease-in-out;
      }

      .score .arc {
        animation: fill 900ms var(--uc-curva) 120ms both;
      }

      .recap li {
        animation: rise var(--uc-mov-lento) var(--uc-curva) both;
      }

      .recap li:nth-child(2) { animation-delay: 90ms; }
      .recap li:nth-child(3) { animation-delay: 180ms; }
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: none; }
    }

    @keyframes pop {
      from { transform: scale(0.2); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    @keyframes fill {
      from { stroke-dashoffset: 1; }
    }
  `,
})
export class QuizCard {
  readonly questions = input.required<QuizQuestion[]>();
  readonly sources = input<GuideSource[]>([]);
  readonly topic = input('');
  /** El estudiante pide otro repaso sobre el mismo tema. */
  readonly again = output<void>();
  /** La tarjeta cambió de tamaño: la conversación la mantiene a la vista. */
  readonly moved = output<QuizMove>();

  protected readonly letters = LETTERS;
  protected readonly group = `quiz-${nextUid++}`;

  protected readonly index = signal(0);
  protected readonly picked = signal<number | null>(null);
  protected readonly checked = signal(false);
  protected readonly results = signal<(boolean | null)[]>([]);

  protected readonly current = computed(() => this.questions()[this.index()]);
  protected readonly finished = computed(() => this.index() >= this.questions().length);
  protected readonly isLast = computed(() => this.index() === this.questions().length - 1);
  protected readonly isRight = computed(() => this.picked() === this.current()?.correct);
  protected readonly okCount = computed(() => this.results().filter((r) => r === true).length);

  protected readonly chosenWhy = computed(() => {
    const picked = this.picked();
    return picked === null ? '' : (this.current()?.options[picked]?.why ?? '');
  });

  protected readonly sourceTitle = computed(() => {
    const number = this.current()?.source;
    return number ? (this.sources()[number - 1]?.title ?? null) : null;
  });

  protected readonly verdict = computed(() => {
    const total = this.questions().length;
    const ok = this.okCount();
    if (ok === total) return { title: '¡Excelente!', text: 'Respondiste todo bien: este tema ya lo manejas con el material publicado.' };
    if (ok >= Math.ceil(total / 2)) return { title: 'Muy bien', text: 'Vas por buen camino. Repasa las preguntas que fallaste con las fuentes de abajo.' };
    return { title: 'Vale la pena repasar', text: 'Lee de nuevo el material de abajo y vuelve a intentarlo: con la práctica se afianza.' };
  });

  protected pick(option: number): void {
    if (!this.checked()) this.picked.set(option);
  }

  /** Un solo botón: primero comprueba la respuesta, después pasa a la siguiente pregunta. */
  protected submit(event?: Event): void {
    event?.preventDefault();
    if (!this.checked()) {
      if (this.picked() === null) return;
      this.results.update((list) => [...list, this.isRight()]);
      this.checked.set(true);
      this.moved.emit('feedback');
      return;
    }
    this.index.update((value) => value + 1);
    this.picked.set(null);
    this.checked.set(false);
    this.moved.emit(this.finished() ? 'result' : 'question');
  }
}
