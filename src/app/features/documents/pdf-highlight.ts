/** Un tramo de texto de la página tal como lo entrega pdf.js. */
export interface TextBox {
  str: string;
  /** Matriz [a, b, c, d, e, f] del tramo en la página. */
  transform: number[];
  width: number;
  eol: boolean;
}

/** Parte de un tramo que hay que subrayar: de `start` a `end` (posiciones dentro de `box.str`). */
export interface Hit {
  box: TextBox;
  start: number;
  end: number;
}

const IGNORED = /[\s\-–*_#`>«»"“”.…]/;

/** Texto de una página sin espacios, guiones ni mayúsculas, recordando de qué tramo sale cada letra. */
export class PageText {
  readonly folded: string;
  private readonly owner: { box: number; at: number }[] = [];

  constructor(readonly boxes: TextBox[]) {
    let folded = '';
    boxes.forEach((box, index) => {
      for (let at = 0; at < box.str.length; at++) {
        const char = box.str[at];
        if (IGNORED.test(char)) continue;
        folded += char.toLowerCase();
        this.owner.push({ box: index, at });
      }
    });
    this.folded = folded;
  }

  /** Tramos (con su parte) que cubren las letras de `from` a `to` del texto simplificado. */
  cover(from: number, to: number): Hit[] {
    const parts = new Map<number, { start: number; end: number }>();
    for (let i = from; i < to; i++) {
      const { box, at } = this.owner[i];
      const part = parts.get(box);
      if (part) part.end = at + 1;
      else parts.set(box, { start: at, end: at + 1 });
    }
    return [...parts].map(([box, part]) => ({ box: this.boxes[box], ...part }));
  }
}

const WINDOW = 36;

/** Cita lista para comparar: sin las comillas ni los puntos suspensivos con que se muestra. */
function fold(quote: string): string {
  let out = '';
  for (const char of quote) if (!IGNORED.test(char)) out += char.toLowerCase();
  return out;
}

/**
 * Busca la cita en la página. Si no aparece entera (el modelo pudo cambiar un signo, o la cita sigue en
 * la página de al lado), subraya los tramos de la cita que sí aparecen, de a unas pocas palabras.
 */
export function findHighlights(page: PageText, quote: string): Hit[] {
  const target = fold(quote);
  if (target.length < 12) return [];

  const whole = page.folded.indexOf(target);
  if (whole >= 0) return page.cover(whole, whole + target.length);

  const ranges: [number, number][] = [];
  for (let from = 0; from + WINDOW <= target.length; from += WINDOW / 2) {
    const piece = target.slice(from, from + WINDOW);
    const at = page.folded.indexOf(piece);
    if (at >= 0) ranges.push([at, at + piece.length]);
  }
  if (ranges.length === 0) return [];

  // Se unen los tramos que se tocan para no dibujar el mismo texto dos veces.
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  return merged.flatMap(([from, to]) => page.cover(from, to));
}
