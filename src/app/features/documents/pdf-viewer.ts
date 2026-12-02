import { isPlatformBrowser } from '@angular/common';
import { Component, computed, effect, ElementRef, inject, input, OnDestroy, PLATFORM_ID, signal, viewChild } from '@angular/core';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { findHighlights, Hit, PageText, TextBox } from './pdf-highlight';

/** Lo que el chat le pide al visor: ir a una hoja y subrayar la cita que allí aparece. */
export interface PdfTarget {
  /** Hoja del archivo (la 1 es la primera). */
  page: number;
  quote: string;
}

/** Rectángulo subrayado, en porcentajes de la hoja: no depende del zoom. */
interface Mark {
  left: number;
  top: number;
  width: number;
  height: number;
}

const GAP = 14;
const PAD_TOP = 16;
const PAD_SIDE = 28;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
/** Hojas que se dibujan por encima y por debajo de lo visible, y a partir de cuándo se liberan. */
const DRAW_AHEAD = 900;
const KEEP_AHEAD = 3200;

/**
 * Visor de PDF propio (pdf.js): todas las hojas en un solo desplazamiento, con zoom, un campo para
 * ir a una página y, cuando el chat señala una cita, salto a su hoja con el texto subrayado.
 */
@Component({
  selector: 'app-pdf-viewer',
  template: `
    <div class="bar">
      <div class="group" role="group" aria-label="Navegación">
        <button type="button" class="tool" (click)="step(-1)" [disabled]="current() <= 1" title="Hoja anterior" aria-label="Hoja anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
        </button>
        <label class="goto">
          <span class="visually-hidden">Ir a la página</span>
          <input
            #goto
            type="text"
            inputmode="numeric"
            autocomplete="off"
            [value]="shown()"
            (focus)="goto.select()"
            (keydown.enter)="jumpToLabel(goto.value); goto.blur()"
            (blur)="goto.value = shown()"
          />
          <span class="of">de {{ totalShown() }}</span>
        </label>
        <button type="button" class="tool" (click)="step(1)" [disabled]="current() >= total()" title="Hoja siguiente" aria-label="Hoja siguiente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>

      <div class="group" role="group" aria-label="Tamaño">
        <button type="button" class="tool" (click)="zoomBy(-0.15)" [disabled]="zoom() <= minZoom" title="Alejar" aria-label="Alejar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <span class="zoom" aria-live="polite">{{ percent() }} %</span>
        <button type="button" class="tool" (click)="zoomBy(0.15)" [disabled]="zoom() >= maxZoom" title="Acercar" aria-label="Acercar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
        </button>
        <button type="button" class="tool" (click)="fit()" title="Ajustar al ancho" aria-label="Ajustar al ancho">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" /></svg>
        </button>
      </div>
    </div>

    <div class="scroll" #scroll (scroll)="onScroll()">
      @if (failed()) {
        <p class="state">No se pudo abrir el documento.</p>
      } @else if (loading()) {
        <p class="state"><span class="spinner" aria-hidden="true"></span>Abriendo el documento…</p>
      }
      <div class="pages" [class.hidden]="loading() || failed()">
        @for (n of numbers(); track n) {
          <div class="pg" [attr.data-n]="n" [style.width.px]="pageWidth()" [style.height.px]="heightOf(n)">
            <canvas></canvas>
            @for (mark of marksOf(n); track $index) {
              <span class="mark" [style.left.%]="mark.left" [style.top.%]="mark.top" [style.width.%]="mark.width" [style.height.%]="mark.height"></span>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 14px;
      padding: 10px 16px;
      border-top: 1px solid var(--uc-borde);
      background: var(--uc-superficie);
    }

    .group {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border: 1.5px solid var(--uc-borde);
      border-radius: var(--uc-radio-pill);
      background: #ffffff;
    }

    .tool {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: 32px;
      height: 32px;
      min-height: 0;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--uc-verde-principal);
      cursor: pointer;
      transition: background-color var(--uc-mov-medio) var(--uc-curva);

      svg {
        width: 18px;
        height: 18px;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      &:disabled {
        opacity: 0.35;
        cursor: default;
      }

      &:not(:disabled):hover {
        background: var(--uc-menta-suave);
      }

      &:focus-visible {
        outline: 2px solid var(--uc-esmeralda);
        outline-offset: 1px;
      }
    }

    .goto {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 6px;
      font-size: 0.9rem;
      font-weight: 600;

      input {
        box-sizing: border-box;
        width: 3.4em;
        height: 30px;
        min-height: 0;
        margin: 0;
        padding: 0 6px;
        line-height: 1;
        border: 1.5px solid var(--uc-borde-firme);
        border-radius: 8px;
        background: #ffffff;
        color: var(--uc-texto);
        font: inherit;
        text-align: center;

        &:focus {
          border-color: var(--uc-esmeralda);
          outline: none;
          box-shadow: 0 0 0 3px var(--uc-menta-suave);
        }
      }

      .of {
        color: var(--uc-texto-suave, #5b6b64);
        font-weight: 500;
        white-space: nowrap;
      }
    }

    .zoom {
      min-width: 3.4em;
      text-align: center;
      font-size: 0.85rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .scroll {
      position: relative;
      flex: 1 1 auto;
      overflow: auto;
      background: #e6ece9;
    }

    .state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 28px;
      color: var(--uc-texto-suave, #5b6b64);
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2.5px solid var(--uc-borde-firme);
      border-top-color: var(--uc-verde-principal);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .pages {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: ${GAP}px;
      width: max-content;
      min-width: 100%;
      padding: ${PAD_TOP}px ${PAD_SIDE}px 28px;
      box-sizing: border-box;

      &.hidden {
        visibility: hidden;
        height: 0;
        padding: 0;
      }
    }

    .pg {
      position: relative;
      flex: 0 0 auto;
      margin-inline: auto;
      background: #ffffff;
      box-shadow: 0 2px 10px rgb(0 0 0 / 16%);

      canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
    }

    .mark {
      position: absolute;
      border-radius: 2px;
      background: rgb(255 214 10 / 40%);
      mix-blend-mode: multiply;
      pointer-events: none;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
})
export class PdfViewer implements OnDestroy {
  /** Dirección del PDF (la sesión viaja en la cookie). */
  readonly url = input.required<string>();
  /** A dónde ir y qué subrayar; un objeto nuevo en cada clic, así que repetir una cita también salta. */
  readonly target = input.required<PdfTarget>();
  /** Hojas que van antes de la «página 1» impresa (la portada): para mostrar la numeración del libro. */
  readonly offset = input(0);

  protected readonly minZoom = MIN_ZOOM;
  protected readonly maxZoom = MAX_ZOOM;
  protected readonly current = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly zoom = signal(1);
  protected readonly percent = computed(() => Math.round(this.zoom() * 100));
  protected readonly numbers = computed(() => Array.from({ length: this.total() }, (_, i) => i + 1));
  protected readonly shown = computed(() => {
    const label = this.current() - this.offset();
    return label > 0 ? String(label) : '–';
  });
  protected readonly totalShown = computed(() => Math.max(1, this.total() - this.offset()));
  protected readonly marks = signal<Record<number, Mark[]>>({});

  private readonly scroll = viewChild.required<ElementRef<HTMLElement>>('scroll');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Ancho disponible para una hoja con zoom 100 %. */
  private readonly fitWidth = signal(600);
  protected readonly pageWidth = computed(() => Math.round(this.fitWidth() * this.zoom()));
  /** Alto/ancho de cada hoja (índice = número de hoja), leído del propio PDF. */
  private readonly ratios = signal<number[]>([]);
  private readonly baseRatio = computed(() => this.ratios()[1] ?? 1.414);

  private doc: PDFDocumentProxy | null = null;
  private loadedUrl = '';
  private opening: Promise<void> | null = null;
  private tops: number[] = [];
  /** Se cambia cada vez que el tamaño de las hojas cambia: invalida lo que ya estaba dibujado. */
  private layoutVersion = 0;
  private readonly drawn = new Map<number, number>();
  private readonly drawing = new Set<number>();
  private frame = 0;
  private resize?: ResizeObserver;
  private firstJump = true;
  private jumpTicket = 0;

  constructor() {
    effect(() => {
      const url = this.url();
      const target = this.target();
      if (!this.browser) return;
      void this.goTo(url, target);
    });
  }

  ngOnDestroy(): void {
    this.resize?.disconnect();
    cancelAnimationFrame(this.frame);
    void this.doc?.destroy();
  }

  protected heightOf(n: number): number {
    return Math.round(this.pageWidth() * (this.ratios()[n] ?? this.baseRatio()));
  }

  protected marksOf(n: number): Mark[] {
    return this.marks()[n] ?? [];
  }

  // ---------------------------------------------------------------- Controles

  protected step(delta: number): void {
    this.jumpTo(Math.min(Math.max(1, this.current() + delta), this.total()), true);
  }

  /** El campo trabaja con la numeración impresa en el libro; la hoja es esa más el desfase. */
  protected jumpToLabel(text: string): void {
    const number = Number.parseInt(text, 10);
    if (!Number.isFinite(number)) return;
    this.jumpTo(Math.min(Math.max(1, number + this.offset()), this.total()), true);
  }

  protected zoomBy(delta: number): void {
    this.setZoom(Math.round((this.zoom() + delta) * 100) / 100);
  }

  protected fit(): void {
    this.setZoom(1);
  }

  protected onScroll(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.refresh();
    });
  }

  // ------------------------------------------------------------ Carga y salto

  private open(url: string): Promise<void> {
    if (this.opening && this.loadedUrl === url) return this.opening;
    this.loadedUrl = url;
    this.loading.set(true);
    this.failed.set(false);
    this.opening = (async () => {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
      const doc = await pdfjs.getDocument({ url, withCredentials: true, disableRange: true, disableStream: true }).promise;
      void this.doc?.destroy();
      this.doc = doc;

      // El tamaño de cada hoja se conoce de antemano: así el desplazamiento no salta al dibujarlas.
      const ratios: number[] = [0];
      for (let from = 1; from <= doc.numPages; from += 24) {
        const batch = await Promise.all(
          Array.from({ length: Math.min(24, doc.numPages - from + 1) }, async (_, i) => {
            const view = (await doc.getPage(from + i)).getViewport({ scale: 1 });
            return view.height / view.width;
          }),
        );
        ratios.push(...batch);
      }
      this.ratios.set(ratios);
      this.total.set(doc.numPages);
      this.measure();
      this.loading.set(false);
      await this.afterLayout();
      this.watchWidth();
    })();
    return this.opening;
  }

  private async goTo(url: string, target: PdfTarget): Promise<void> {
    const ticket = ++this.jumpTicket;
    try {
      await this.open(url);
      if (ticket !== this.jumpTicket || !this.doc) return;

      const wanted = Math.min(Math.max(1, target.page), this.doc.numPages);
      const found = await this.locate(wanted, target.quote);
      if (ticket !== this.jumpTicket) return;

      this.marks.set(found ? { [found.page]: found.marks } : {});
      await this.afterLayout();
      this.jumpTo(found?.page ?? wanted, !this.firstJump, found?.marks[0]);
      this.firstJump = false;
    } catch {
      if (ticket === this.jumpTicket) {
        this.failed.set(true);
        this.loading.set(false);
      }
    }
  }

  /** Busca la cita en la hoja pedida y, si no está, en las vecinas: el desfase de numeración no importa. */
  private async locate(wanted: number, quote: string): Promise<{ page: number; marks: Mark[] } | null> {
    const doc = this.doc;
    if (!doc || !quote.trim()) return null;
    const pdfjs = await import('pdfjs-dist');
    for (const candidate of [wanted, wanted - 1, wanted + 1]) {
      if (candidate < 1 || candidate > doc.numPages) continue;
      const page = await doc.getPage(candidate);
      const content = await page.getTextContent();
      const boxes: TextBox[] = [];
      for (const item of content.items) {
        if (!('str' in item)) continue; // marcas de contenido: no llevan texto
        boxes.push({ str: item.str, transform: item.transform, width: item.width, eol: item.hasEOL });
      }
      const hits = findHighlights(new PageText(boxes), quote);
      if (hits.length === 0) continue;

      const view = page.getViewport({ scale: 1 });
      return { page: candidate, marks: hits.map((hit) => toMark(pdfjs, view, hit)) };
    }
    return null;
  }

  // ------------------------------------------------------------------ Diseño

  /** Alturas acumuladas: con ellas se sabe qué hojas se ven sin leer el DOM. */
  private measure(): void {
    const tops: number[] = [];
    let y = PAD_TOP;
    for (let n = 1; n <= this.total(); n++) {
      tops.push(y);
      y += this.heightOf(n) + GAP;
    }
    this.tops = tops;
  }

  private watchWidth(): void {
    const element = this.scroll().nativeElement;
    const apply = () => {
      const width = Math.max(280, element.clientWidth - PAD_SIDE * 2 - 12);
      if (Math.abs(width - this.fitWidth()) < 6) return;
      this.relayout(() => this.fitWidth.set(width));
    };
    apply();
    if (this.resize || typeof ResizeObserver === 'undefined') return;
    this.resize = new ResizeObserver(apply);
    this.resize.observe(element);
  }

  private setZoom(value: number): void {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
    if (next === this.zoom()) return;
    this.relayout(() => this.zoom.set(next));
  }

  /** Cambia el tamaño de las hojas sin perder el lugar: se vuelve a la misma hoja y a la misma altura dentro de ella. */
  private relayout(change: () => void): void {
    const element = this.scroll().nativeElement;
    const n = this.current();
    const inside = this.tops.length >= n ? (element.scrollTop - this.tops[n - 1]) / Math.max(1, this.heightOf(n)) : 0;
    change();
    this.layoutVersion++;
    this.drawn.clear();
    this.measure();
    void this.afterLayout().then(() => {
      if (this.tops.length >= n) element.scrollTop = this.tops[n - 1] + inside * this.heightOf(n);
      this.refresh();
    });
  }

  private afterLayout(): Promise<void> {
    return new Promise((done) => setTimeout(() => requestAnimationFrame(() => done()), 0));
  }

  private jumpTo(page: number, smooth: boolean, mark?: Mark): void {
    const top = this.tops[page - 1];
    if (top === undefined) return;
    // Con una cita, se deja la línea subrayada a la vista (no pegada al borde) y no solo el inicio de la hoja.
    const inside = mark ? (mark.top / 100) * this.heightOf(page) - 90 : -8;
    this.scroll().nativeElement.scrollTo({ top: Math.max(0, top + inside), behavior: smooth ? 'smooth' : 'auto' });
    this.current.set(page);
    this.onScroll();
  }

  // ----------------------------------------------------------------- Dibujo

  /** Dibuja las hojas cercanas a la vista, libera las lejanas y calcula la hoja actual. */
  private refresh(): void {
    const element = this.scroll().nativeElement;
    if (this.tops.length === 0) return;
    const top = element.scrollTop;
    const bottom = top + element.clientHeight;

    let current = 1;
    for (let n = 1; n <= this.tops.length; n++) {
      const start = this.tops[n - 1];
      const end = start + this.heightOf(n);
      if (start <= top + element.clientHeight * 0.3) current = n;
      if (end >= top - DRAW_AHEAD && start <= bottom + DRAW_AHEAD) void this.draw(n);
      else if (this.drawn.has(n) && (end < top - KEEP_AHEAD || start > bottom + KEEP_AHEAD)) this.release(n);
    }
    this.current.set(current);
  }

  private async draw(n: number): Promise<void> {
    if (!this.doc || this.drawn.get(n) === this.layoutVersion || this.drawing.has(n)) return;
    const version = this.layoutVersion;
    this.drawing.add(n);
    try {
      const canvas = this.host.nativeElement.querySelector<HTMLCanvasElement>(`.pg[data-n="${n}"] canvas`);
      if (!canvas) return;
      const page = await this.doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: this.pageWidth() / base.width });
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      const context = canvas.getContext('2d');
      if (!context) return;
      await page.render({ canvasContext: context, viewport, transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined }).promise;
      if (version === this.layoutVersion) this.drawn.set(n, version);
    } catch {
      // Una hoja que no se dibuja no debe tumbar al resto: se reintenta al volver a verla.
    } finally {
      this.drawing.delete(n);
    }
  }

  private release(n: number): void {
    const canvas = this.host.nativeElement.querySelector<HTMLCanvasElement>(`.pg[data-n="${n}"] canvas`);
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
    this.drawn.delete(n);
  }
}

/** Pasa un tramo subrayado a porcentajes de la hoja. */
function toMark(pdfjs: typeof import('pdfjs-dist'), view: { width: number; height: number; transform: number[] }, hit: Hit): Mark {
  const [, , , , x, y] = pdfjs.Util.transform(view.transform, hit.box.transform);
  const size = Math.hypot(hit.box.transform[2], hit.box.transform[3]);
  const length = Math.max(1, hit.box.str.length);
  const left = x + (hit.box.width * hit.start) / length;
  const width = (hit.box.width * (hit.end - hit.start)) / length;
  const top = y - size * 0.86;
  return {
    left: (left / view.width) * 100,
    top: (top / view.height) * 100,
    width: (width / view.width) * 100,
    height: ((size * 1.15) / view.height) * 100,
  };
}
