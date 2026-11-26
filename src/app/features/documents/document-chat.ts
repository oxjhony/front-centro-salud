import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api, errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth';
import { ChatTraceEvent, DocumentChatAnswer, DocumentLocation, FoundDocument } from '../../core/models';
import { Icon } from '../../shared/icon';
import { renderDocument } from './document-render';
import { PdfTarget, PdfViewer } from './pdf-viewer';

/** Trozo de una respuesta: texto corrido o el número de una fuente (un botón que abre su ubicación). */
interface Part {
  text?: string;
  cite?: number;
}

interface Message {
  id: number;
  from: 'student' | 'assistant';
  text: string;
  /** La respuesta partida en texto y números de fuente, lista para dibujar. */
  parts?: Part[];
  answer?: DocumentChatAnswer;
  failed?: boolean;
}

/** Documentos que se muestran en el panel derecho y cuál subrayado tiene el foco. */
interface Panel {
  messageId: number;
  documents: FoundDocument[];
  active: number;
  focus: number;
}

/** PDF abierto en el panel derecho. */
interface PdfView {
  title: string;
  url: string;
  /** Hoja y cita a la que ir; un objeto nuevo en cada clic. */
  target: PdfTarget;
  /** Hojas antes de la página 1 impresa (portada), para mostrar la numeración del libro. */
  offset: number;
}

/** Parte la respuesta en texto y números de fuente; un número sin ubicación se deja como texto. */
function citeParts(text: string, locations: number): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[(\d+)\]/g)) {
    const number = Number(match[1]);
    if (number < 1 || number > locations) continue;
    // El número va pegado a la palabra que respalda, sin el espacio que lo separaba.
    const before = text.slice(last, match.index).replace(/ $/, '');
    if (before) parts.push({ text: before });
    parts.push({ cite: number });
    last = match.index + match[0].length;
  }
  const rest = text.slice(last);
  if (rest) parts.push({ text: rest });
  return parts;
}

/**
 * Chat con los documentos cargados. Responde, dice en qué documento y sección está la información
 * y, cuando el usuario abre un documento, divide la pantalla: a la derecha, en pestañas, el documento
 * con lo hallado subrayado.
 */
@Component({
  selector: 'app-document-chat',
  imports: [FormsModule, Icon, PdfViewer],
  template: `
    <section class="assistant">
      <div class="workspace" [class.split]="panel() !== null || pdf() !== null">
        <div class="col-chat">
          <div class="chat" #log role="log" aria-live="polite" aria-label="Conversación con el asistente de documentos">
            @for (message of messages(); track message.id) {
              @if (message.from === 'student') {
                <div class="msg msg-student">
                  <p>{{ message.text }}</p>
                </div>
              } @else {
                <article class="msg msg-assistant" [class.failed]="message.failed" [class.open]="panel()?.messageId === message.id">
                  <span class="avatar" aria-hidden="true"><app-icon name="sparkles" /></span>
                  <div class="msg-body">
                    <p class="answer">
                      @if (message.parts; as parts) {
                        @for (part of parts; track $index) {
                          @if (part.cite) {
                            <button type="button" class="cite" (click)="openCite(message, part.cite)" [attr.aria-label]="'Ver la fuente ' + part.cite" [title]="'Ver la fuente ' + part.cite">{{ part.cite }}</button>
                          } @else {
                            <span>{{ part.text }}</span>
                          }
                        }
                      } @else {
                        <span>{{ message.text }}</span>
                      }
                    </p>

                    @if (message.answer; as answer) {
                      @if (answer.found) {
                        <h2 class="where-title">Dónde está</h2>
                        <ul class="where">
                          @for (location of answer.locations; track $index) {
                            <li>
                              <button type="button" class="where-item" (click)="openLocation(message, location)">
                                <span class="where-num" aria-hidden="true">{{ $index + 1 }}</span>
                                <span class="where-text">
                                  <strong>{{ tabLabel(location.title) }}</strong>
                                  @if (location.section || location.page) {
                                    <span class="where-section">{{ place(location) }}</span>
                                  }
                                  <q class="where-quote">{{ location.quote }}</q>
                                </span>
                                <app-icon name="arrow-right" />
                              </button>
                            </li>
                          }
                        </ul>
                        @if (answer.documents.length > 0 && panel()?.messageId !== message.id) {
                          <button type="button" class="reopen" (click)="openMessage(message)">
                            <app-icon name="book-open" />Ver {{ answer.documents.length === 1 ? 'el documento' : 'los documentos' }}
                          </button>
                        }
                      }
                    }
                  </div>
                </article>
              }
            }

            @if (busy()) {
              <div class="msg msg-assistant thinking">
                <span class="avatar" aria-hidden="true"><app-icon name="sparkles" /></span>
                <div class="msg-body">
                  <svg class="pulse" viewBox="0 0 120 24" aria-hidden="true">
                    <path d="M0 12h34l6-9 8 18 7-15 5 6h60" />
                  </svg>
                  <p class="meta">Buscando en los documentos…</p>
                </div>
              </div>
            }
          </div>

          <form class="composer" (ngSubmit)="send()">
            <label class="visually-hidden" for="doc-question">Tu pregunta sobre los documentos</label>
            <textarea
              id="doc-question"
              name="question"
              rows="2"
              maxlength="500"
              placeholder="Escribe tu pregunta"
              [(ngModel)]="question"
              (keydown.enter)="onEnter($event)"
              [disabled]="busy()"
            ></textarea>
            <div class="composer-actions">
              @if (messages().length > 0) {
                <button type="button" class="secondary icon-only" (click)="reset()" [disabled]="busy()" title="Nueva conversación">
                  <app-icon name="rotate-ccw" /><span class="visually-hidden">Nueva conversación</span>
                </button>
              }
              <button type="submit" class="send" [disabled]="busy() || question.trim().length < 3">
                <span>Enviar</span><app-icon name="send" />
              </button>
            </div>
          </form>

        </div>

        @if (panel(); as current) {
          <aside class="col-docs" aria-label="Documentos encontrados">
            <header class="docs-head">
              <div class="docs-tabs" role="group" aria-label="Documentos">
                @for (doc of current.documents; track doc.name; let i = $index) {
                  <button type="button" class="doc-tab" [class.active]="i === current.active" [attr.aria-pressed]="i === current.active" (click)="selectDocument(i)">
                    <app-icon name="file-text" /><span>{{ tabLabel(doc.title) }}</span>
                  </button>
                }
              </div>
              <button type="button" class="secondary icon-only close" (click)="closePanel()" title="Cerrar documentos">
                <app-icon name="x" /><span class="visually-hidden">Cerrar documentos</span>
              </button>
            </header>

            @if (activeDocument(); as doc) {
              <div class="docs-scroll" #pane>
                <article class="doc">
                  @for (block of blocks(); track $index) {
                    <div class="block" [class]="'block-' + block.kind">
                      @if (block.number) {
                        <span class="num">{{ block.number }}</span>
                      }
                      <span class="line">
                        @for (piece of block.pieces; track $index) {
                          @if (piece.mark !== null) {
                            <mark [attr.data-mark]="piece.mark" [class.focus]="piece.mark === current.focus" [class.bold]="piece.bold">{{ piece.text }}</mark>
                          } @else if (piece.bold) {
                            <strong>{{ piece.text }}</strong>
                          } @else {
                            {{ piece.text }}
                          }
                        }
                      </span>
                    </div>
                  }
                </article>
              </div>
            }
          </aside>
        } @else if (pdf(); as file) {
          <aside class="col-docs" aria-label="Documento en PDF">
            <header class="pdf-head">
              <div class="pdf-title">
                <span class="pdf-badge" aria-hidden="true"><app-icon name="file-text" /></span>
                <span class="pdf-name">
                  <strong>{{ tabLabel(file.title) }}</strong>
                  <small>Documento PDF</small>
                </span>
              </div>
              <button type="button" class="secondary icon-only close" (click)="closePanel()" title="Cerrar documento">
                <app-icon name="x" /><span class="visually-hidden">Cerrar documento</span>
              </button>
            </header>
            <app-pdf-viewer class="pdf-frame" [url]="file.url" [target]="file.target" [offset]="file.offset" />
          </aside>
        }
      </div>

      @if (traceStarted()) {
        <section class="debug" [class.wide]="panel() !== null || pdf() !== null" aria-label="Depuración: qué está haciendo el asistente">
          <header class="debug-head">
            <strong>Depuración</strong>
            <span class="debug-clock" [class.running]="busy()">{{ busy() ? 'en curso' : 'terminado' }} · {{ seconds(elapsed()) }}</span>
            <button type="button" class="debug-toggle" (click)="debugOpen.set(!debugOpen())" [attr.aria-expanded]="debugOpen()">
              {{ debugOpen() ? 'Ocultar' : 'Mostrar' }}
            </button>
          </header>
          @if (debugOpen()) {
            <ol class="debug-log" #debugLog>
              @for (event of lastEvents(); track event.at + event.step) {
                <li [class.slow]="event.ms >= 2000" [class.bad]="event.step.startsWith('FALLÓ') || event.step.startsWith('Terminó con error')">
                  <span class="t">+{{ seconds(event.at) }}</span>
                  <span class="s">{{ event.step }}@if (event.detail) { <em>— {{ event.detail }}</em> }</span>
                  <span class="d">{{ seconds(event.ms) }}</span>
                </li>
              }
              @if (busy()) {
                <li class="wait"><span class="t">+{{ seconds(elapsed()) }}</span><span class="s">esperando al servidor…</span><span class="d">{{ seconds(sinceLast()) }}</span></li>
              }
            </ol>
          }
        </section>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .assistant {
      margin: 0 auto;
    }

    /* ------------------------------------------------------ Pantalla (se divide en 2) */
    .workspace {
      --alto: min(74vh, 740px);
      display: grid;
      grid-template-columns: minmax(0, 880px);
      justify-content: center;
      gap: 24px;
      transition: grid-template-columns var(--uc-mov-lento) var(--uc-curva);
    }

    .workspace.split {
      grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
      justify-content: stretch;
      align-items: start;
    }

    .col-chat,
    .col-docs {
      min-width: 0;
    }

    .col-chat {
      display: flex;
      flex-direction: column;
    }

    .split .col-chat {
      height: var(--alto);
    }

    /* ------------------------------------------------------------ Conversación */
    .chat {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 18px;
      min-height: 320px;
      max-height: min(62vh, 640px);
      overflow-y: auto;
      padding: 24px;
      border-radius: var(--uc-radio-xl) var(--uc-radio-xl) 0 0;
      background:
        radial-gradient(circle at 100% 0, var(--uc-menta-tint), transparent 42%),
        var(--uc-superficie-alt);
      scroll-behavior: smooth;
    }

    .split .chat {
      max-height: none;
      min-height: 0;
    }

    .msg {
      max-width: 94%;

      p {
        margin: 0;
      }
    }

    .msg-student {
      align-self: flex-end;
      padding: 12px 18px;
      border-radius: var(--uc-radio-lg) var(--uc-radio-lg) var(--uc-radio-sm) var(--uc-radio-lg);
      background-color: var(--uc-verde-principal);
      color: #ffffff;
    }

    .msg-assistant {
      align-self: flex-start;
      display: flex;
      gap: 12px;
      align-items: flex-start;
      min-width: 0;
    }

    .avatar {
      flex: 0 0 auto;
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: var(--uc-verde-principal);
      color: var(--uc-dorado-vivo);
    }

    .msg-body {
      min-width: 0;
      padding: 14px 18px;
      border: 1px solid var(--uc-borde);
      border-radius: var(--uc-radio-sm) var(--uc-radio-lg) var(--uc-radio-lg) var(--uc-radio-lg);
      background-color: var(--uc-superficie);
      transition: border-color var(--uc-mov-medio) var(--uc-curva);
    }

    .open .msg-body {
      border-color: var(--uc-dorado-vivo);
    }

    .failed .msg-body {
      border-color: var(--uc-peligro-borde);
      background-color: var(--uc-peligro-suave);
      color: var(--uc-peligro-texto);
    }

    .answer {
      line-height: 1.6;
      white-space: pre-line;
    }

    /* ------------------------------------------------------------- Dónde está */
    /* El número que cierra una frase: lleva a la parte del documento que la respalda. */
    .cite {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: 20px;
      min-height: 0;
      height: 20px;
      margin: 0 3px 0 2px;
      padding: 0 6px;
      border: 0;
      border-radius: var(--uc-radio-pill);
      background: var(--uc-verde-principal);
      color: #ffffff;
      font: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      line-height: 1;
      vertical-align: 0.12em;
      cursor: pointer;
      transition:
        background-color var(--uc-mov-medio) var(--uc-curva),
        transform var(--uc-mov-medio) var(--uc-curva);

      &:hover {
        background: var(--uc-esmeralda);
        transform: translateY(-1px);
      }

      &:focus-visible {
        outline: 2px solid var(--uc-dorado-vivo);
        outline-offset: 2px;
      }
    }

    .where-num {
      display: inline-grid;
      flex: 0 0 auto;
      place-items: center;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--uc-verde-principal);
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 700;
    }

    .where-title {
      margin: 14px 0 8px;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--uc-texto-suave);
    }

    .where {
      display: grid;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .where-item {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      width: 100%;
      padding: 10px 14px;
      border: 1px solid var(--uc-borde);
      border-radius: var(--uc-radio);
      background: var(--uc-superficie);
      color: var(--uc-texto);
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition:
        border-color var(--uc-mov-medio) var(--uc-curva),
        transform var(--uc-mov-medio) var(--uc-curva);

      > .icon:first-child {
        flex: 0 0 auto;
        color: var(--uc-esmeralda);
      }

      > .icon:last-child {
        flex: 0 0 auto;
        margin-left: auto;
        color: var(--uc-esmeralda);
      }

      &:hover {
        border-color: var(--uc-esmeralda);
        transform: translateX(3px);
      }
    }

    .where-text {
      display: grid;
      flex: 1 1 auto;
      gap: 2px;
      min-width: 0;
      text-align: left;
    }

    .where-section {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--uc-dorado-texto);
    }

    .where-quote {
      display: -webkit-box;
      overflow: hidden;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      font-size: 0.85rem;
      color: var(--uc-texto-suave);
      quotes: '«' '»';
    }

    .reopen {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 6px 14px;
      border: 1.5px solid var(--uc-menta-borde);
      border-radius: var(--uc-radio-pill);
      background: var(--uc-menta-suave);
      color: var(--uc-verde-principal);
      font: inherit;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;

      &:hover {
        border-color: var(--uc-esmeralda);
      }
    }

    .thinking .msg-body {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .pulse {
      width: 96px;
      height: 22px;

      path {
        fill: none;
        stroke: var(--uc-esmeralda);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }

    /* --------------------------------------------------------------- Redactar */
    .composer {
      display: flex;
      gap: 12px;
      align-items: flex-end;
      padding: 16px;
      border: 1.5px solid var(--uc-borde);
      border-top: 0;
      border-radius: 0 0 var(--uc-radio-xl) var(--uc-radio-xl);
      background-color: var(--uc-superficie);

      textarea {
        flex: 1 1 auto;
        min-height: 52px;
        max-height: 160px;
        resize: vertical;
        border-radius: var(--uc-radio-lg);
      }
    }

    .composer-actions {
      display: flex;
      gap: 8px;
    }

    .icon-only {
      padding: 10px 13px;
    }

    /* ------------------------------------------------------ Cuadro de depuración */
    .debug {
      max-width: 880px;
      margin: 18px auto 0;
      border-radius: var(--uc-radio);
      background: #0f1f1a;
      color: #cfe9dc;
      font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
      font-size: 0.9rem;
      overflow: hidden;
    }

    .debug.wide {
      max-width: none;
    }

    .debug-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 14px;
      background: #16302a;

      strong {
        color: var(--uc-dorado-vivo);
      }
    }

    .debug-clock {
      margin-left: auto;
      color: #8fb9a6;

      &.running {
        color: var(--uc-dorado-vivo);
      }
    }

    .debug-toggle {
      padding: 2px 10px;
      border: 1px solid #3c6b5a;
      border-radius: var(--uc-radio-pill);
      background: transparent;
      color: #cfe9dc;
      font: inherit;
      cursor: pointer;
    }

    .debug-log {
      display: grid;
      gap: 2px;
      margin: 0;
      padding: 12px 16px;
      min-height: 280px;
      overflow-y: auto;
      list-style: none;

      li {
        display: grid;
        grid-template-columns: 4.5em minmax(0, 1fr) 4.5em;
        gap: 10px;
      }

      .t,
      .d {
        color: #6f9d89;
      }

      .d {
        text-align: right;
      }

      .s {
        overflow-wrap: anywhere;
      }

      em {
        color: #9cc7b3;
        font-style: normal;
      }

      .slow .d {
        color: var(--uc-dorado-vivo);
        font-weight: 700;
      }

      .bad .s {
        color: #ff9b9b;
        font-weight: 700;
      }

      .wait .s {
        color: var(--uc-dorado-vivo);
      }
    }

    /* ------------------------------------------------- Panel de documentos (derecha) */
    .col-docs {
      display: flex;
      flex-direction: column;
      height: var(--alto);
      overflow: hidden;
      border: 1.5px solid var(--uc-borde);
      border-radius: var(--uc-radio-xl);
      background: var(--uc-superficie);
    }

    .docs-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px 0;
    }

    .pdf-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
    }

    .pdf-title {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .pdf-badge {
      display: grid;
      flex: 0 0 auto;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--uc-menta-suave);
      color: var(--uc-verde-principal);
      font-size: 1.2rem;
    }

    .pdf-name {
      display: grid;
      min-width: 0;

      strong {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 1rem;
        line-height: 1.25;
      }

      small {
        color: var(--uc-texto-suave);
        font-size: 0.78rem;
      }
    }

    .docs-tabs {
      display: flex;
      flex: 1 1 auto;
      flex-wrap: wrap;
      gap: 8px;
      min-width: 0;
    }

    .doc-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      padding: 8px 16px;
      border: 1.5px solid var(--uc-borde-firme);
      border-radius: var(--uc-radio-pill);
      background: transparent;
      color: var(--uc-texto);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color var(--uc-mov-medio) var(--uc-curva),
        border-color var(--uc-mov-medio) var(--uc-curva);

      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      &:hover {
        border-color: var(--uc-esmeralda);
        background: var(--uc-menta-suave);
      }

      &.active {
        border-color: var(--uc-verde-principal);
        background: var(--uc-verde-principal);
        color: #ffffff;
        box-shadow: inset 0 -3px 0 var(--uc-dorado-vivo);
      }
    }

    .close {
      flex: 0 0 auto;
    }

    .pdf-frame {
      flex: 1 1 auto;
      min-height: 0;
      margin-top: 14px;
    }

    .docs-scroll {
      position: relative;
      flex: 1 1 auto;
      overflow-y: auto;
      margin-top: 14px;
      padding: 14px 28px 40px;
      border-top: 1px solid var(--uc-borde);
    }

    .doc {
      line-height: 1.7;
    }

    .block {
      display: flex;
      gap: 10px;
      margin: 0 0 8px;
    }

    .block-h1 .line {
      display: block;
      margin: 14px 0 6px;
      font-size: 1.5rem;
      font-weight: 800;
      line-height: 1.25;
      color: var(--uc-verde-principal);
    }

    .block-h2 .line {
      display: block;
      margin: 22px 0 4px;
      padding-bottom: 4px;
      border-bottom: 2px solid var(--uc-menta-tint);
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--uc-verde-principal);
    }

    .block-h3 .line {
      display: block;
      margin: 14px 0 2px;
      font-weight: 800;
    }

    .block-li {
      padding-left: 6px;

      &::before {
        content: '';
        flex: 0 0 auto;
        width: 7px;
        height: 7px;
        margin-top: 0.7em;
        border-radius: 50%;
        background: var(--uc-esmeralda);
      }
    }

    .block-oli {
      padding-left: 6px;
    }

    .num {
      flex: 0 0 auto;
      min-width: 1.4em;
      font-weight: 800;
      color: var(--uc-esmeralda);
    }

    .line {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    /* Lo que la IA encontró: subrayado dorado con fondo suave. */
    mark {
      padding: 1px 2px;
      border-radius: 4px;
      background-color: var(--uc-dorado-suave);
      color: var(--uc-texto);
      text-decoration: underline 3px var(--uc-dorado-vivo);
      text-underline-offset: 4px;
      -webkit-box-decoration-break: clone;
      box-decoration-break: clone;

      &.bold {
        font-weight: 700;
      }

      &.focus {
        background-color: var(--uc-dorado-borde);
        outline: 2px solid var(--uc-dorado-vivo);
        outline-offset: 2px;
      }
    }

    @media (max-width: 1023.98px) {
      .workspace.split {
        grid-template-columns: minmax(0, 1fr);
      }

      .split .col-chat {
        height: auto;
      }

      .split .chat {
        max-height: 56vh;
        min-height: 260px;
      }

      .col-docs {
        height: 70vh;
      }
    }

    @media (max-width: 600px) {
      .chat {
        padding: 16px;
      }

      .msg {
        max-width: 100%;
      }

      .composer {
        flex-direction: column;
        align-items: stretch;

        .composer-actions {
          justify-content: flex-end;
        }
      }

      .docs-scroll {
        padding-inline: 18px;
      }
    }

    /* --------------------------------------------------------------- Movimiento */
    @media (prefers-reduced-motion: no-preference) {
      .msg {
        animation: rise var(--uc-mov-lento) var(--uc-curva) both;
      }

      .col-docs {
        animation: dock var(--uc-mov-lento) var(--uc-curva) both;
      }

      .doc {
        animation: fade var(--uc-mov-lento) var(--uc-curva) both;
      }

      /* El subrayado se dibuja de izquierda a derecha, como un marcador. */
      mark {
        background-image: linear-gradient(var(--uc-dorado-borde), var(--uc-dorado-borde));
        background-repeat: no-repeat;
        background-position: 0 100%;
        background-size: 0% 100%;
        animation: sweep 900ms var(--uc-curva) 350ms forwards;
      }

      .pulse path {
        stroke-dasharray: 150;
        animation: trace 1.4s linear infinite;
      }

      .thinking .avatar {
        animation: beat 1.4s ease-in-out infinite;
      }
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: none; }
    }

    @keyframes dock {
      from { opacity: 0; transform: translateX(36px); }
      to { opacity: 1; transform: none; }
    }

    @keyframes fade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes sweep {
      to { background-size: 100% 100%; }
    }

    @keyframes trace {
      from { stroke-dashoffset: 150; }
      to { stroke-dashoffset: -150; }
    }

    @keyframes beat {
      0%, 100% { transform: scale(1); }
      20% { transform: scale(1.12); }
      40% { transform: scale(0.97); }
    }
  `,
})
export class DocumentChat {
  private readonly api = inject(Api);
  private readonly auth = inject(AuthService);
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  private readonly pane = viewChild<ElementRef<HTMLElement>>('pane');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly messages = signal<Message[]>([]);
  protected readonly busy = signal(false);
  protected readonly trace = signal<ChatTraceEvent[]>([]);
  protected readonly traceStarted = signal(false);
  protected readonly debugOpen = signal(true);
  protected readonly elapsed = signal(0);
  protected readonly panel = signal<Panel | null>(null);
  protected readonly pdf = signal<PdfView | null>(null);
  /** Solo los últimos 50 registros: el cuadro se expande con ellos, sin volverse gigante. */
  protected readonly lastEvents = computed(() => this.trace().slice(-50));
  protected readonly firstName = computed(() => this.auth.user()?.displayName.split(/\s+/)[0] ?? '');

  protected readonly activeDocument = computed(() => {
    const panel = this.panel();
    return panel ? (panel.documents[panel.active] ?? null) : null;
  });
  protected readonly blocks = computed(() => {
    const doc = this.activeDocument();
    return doc ? renderDocument(doc.text, doc.highlights) : [];
  });

  protected question = '';
  private nextId = 1;

  /** «Sección · página 22»: dónde está la cita dentro del documento. */
  protected place(location: DocumentLocation): string {
    return [location.section, location.page ? `página ${location.page}` : null].filter(Boolean).join(' · ');
  }

  /** El título sin el apellido «: guía de estudio», para que las pestañas sean cortas. */
  protected tabLabel(title: string): string {
    return title.replace(/\s*[:\-–]\s*guía de estudio\s*$/i, '');
  }

  /** Enter envia; Mayus + Enter hace un salto de linea. */
  protected onEnter(event: Event): void {
    if ((event as KeyboardEvent).shiftKey) return;
    event.preventDefault();
    void this.send();
  }

  protected async send(text = this.question): Promise<void> {
    const question = text.trim();
    if (question.length < 3 || this.busy()) return;

    this.question = '';
    this.push({ from: 'student', text: question });
    this.busy.set(true);
    const traceId = crypto.randomUUID();
    const stop = this.watch(traceId);
    try {
      const answer = await this.api.askDocuments(question, traceId);
      if (answer.trace) this.trace.set(answer.trace);
      this.push({ from: 'assistant', text: answer.answer, parts: citeParts(answer.answer, answer.locations.length), answer });
    } catch (error) {
      this.push({ from: 'assistant', text: errorMessage(error), failed: true });
    } finally {
      stop();
      this.busy.set(false);
      this.scrollChat();
    }
  }

  /** Mientras la respuesta se prepara: cuenta el tiempo y pide la bitácora al servidor cada 700 ms. */
  private watch(traceId: string): () => void {
    const started = Date.now();
    this.trace.set([]);
    this.traceStarted.set(true);
    this.elapsed.set(0);
    let polling = false;
    const tick = setInterval(() => this.elapsed.set(Date.now() - started), 200);
    const poll = setInterval(async () => {
      if (polling) return;
      polling = true;
      try {
        const { events } = await this.api.documentChatTrace(traceId);
        if (events.length >= this.trace().length) this.trace.set(events);
      } catch {
        // El cuadro de depuración nunca debe estorbar a la respuesta.
      } finally {
        polling = false;
      }
    }, 700);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
      this.elapsed.set(Date.now() - started);
    };
  }

  protected seconds(ms: number): string {
    return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
  }

  /** Tiempo desde el último paso registrado: lo que lleva esperando el paso en curso. */
  protected sinceLast(): number {
    const last = this.trace().at(-1);
    return Math.max(0, this.elapsed() - (last?.at ?? 0));
  }

  /** Abre los documentos de una respuesta, con el primer subrayado a la vista. */
  protected openMessage(message: Message): void {
    const documents = message.answer?.documents ?? [];
    if (documents.length === 0) return;
    this.pdf.set(null);
    this.panel.set({ messageId: message.id, documents, active: 0, focus: 0 });
    this.scrollToMark();
  }

  /** El número que sigue a una frase abre la ubicación (hoja y cita) que respalda lo que se dijo. */
  protected openCite(message: Message, number: number): void {
    const location = message.answer?.locations[number - 1];
    if (location) this.openLocation(message, location);
  }

  /** Abre el documento de una ubicación y lleva la vista al pasaje subrayado. */
  protected openLocation(message: Message, location: DocumentLocation): void {
    if (location.pdfPage) {
      // Un PDF se muestra en el mismo panel derecho, directo en la página de la cita.
      this.panel.set(null);
      this.pdf.set({
        title: location.title,
        url: this.api.documentFileUrl(location.document),
        target: { page: location.pdfPage, quote: location.quote },
        offset: location.page ? location.pdfPage - location.page : 0,
      });
      return;
    }
    const documents = message.answer?.documents ?? [];
    if (documents.length === 0) return;
    this.pdf.set(null);
    const active = Math.max(0, documents.findIndex((doc) => doc.name === location.document));
    const focus = Math.max(0, documents[active]?.highlights.findIndex((h) => h.section === location.section) ?? 0);
    this.panel.set({ messageId: message.id, documents, active, focus });
    this.scrollToMark();
  }

  protected selectDocument(index: number): void {
    this.panel.update((panel) => (panel ? { ...panel, active: index, focus: 0 } : panel));
    this.scrollToMark();
  }

  protected closePanel(): void {
    this.panel.set(null);
    this.pdf.set(null);
  }

  protected reset(): void {
    this.messages.set([]);
    this.panel.set(null);
    this.pdf.set(null);
    this.trace.set([]);
    this.traceStarted.set(false);
    this.question = '';
  }

  private push(message: Omit<Message, 'id'>): Message {
    const created = { ...message, id: this.nextId++ };
    this.messages.update((list) => [...list, created]);
    this.scrollChat();
    return created;
  }

  private scrollChat(): void {
    setTimeout(() => {
      const log = this.log()?.nativeElement;
      if (log) log.scrollTop = log.scrollHeight;
    });
  }

  /** Centra el subrayado con foco dentro del panel; en pantallas pequeñas, además, lleva la vista al panel. */
  private scrollToMark(): void {
    setTimeout(() => {
      // Con una sola columna el documento queda debajo del chat: se baja hasta él.
      if (window.matchMedia('(max-width: 1023.98px)').matches) {
        this.host.nativeElement.querySelector('.col-docs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const pane = this.pane()?.nativeElement;
      const focus = this.panel()?.focus;
      const mark = pane?.querySelector<HTMLElement>(`mark[data-mark="${focus}"]`);
      if (!pane || !mark) return;
      const top = mark.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop;
      pane.scrollTo({ top: Math.max(0, top - pane.clientHeight / 3), behavior: 'smooth' });
    }, 250);
  }
}
