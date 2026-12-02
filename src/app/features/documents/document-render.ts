import { DocumentHighlight } from '../../core/models';

/** Tramo de texto de una línea; `mark` es el índice del subrayado al que pertenece, si lo hay. */
export interface Piece {
  text: string;
  bold: boolean;
  mark: number | null;
}

export type BlockKind = 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'oli';

export interface Block {
  kind: BlockKind;
  /** Número de una lista ordenada ("1."). */
  number?: string;
  pieces: Piece[];
}

const HEADING = /^(#{1,6})[ \t]+/;
const BULLET = /^[ \t]*[-*][ \t]+/;
const ORDERED = /^[ \t]*(\d+)\.[ \t]+/;

/**
 * Convierte el Markdown del documento en bloques para mostrar, conservando las posiciones del texto
 * original: así cada tramo sabe si cae dentro de un subrayado. Las marcas de Markdown (#, -, **)
 * no se muestran, pero siguen contando para ubicar el subrayado.
 */
export function renderDocument(text: string, highlights: DocumentHighlight[]): Block[] {
  const blocks: Block[] = [];
  let offset = 0;

  for (const line of text.split('\n')) {
    const lineStart = offset;
    offset += line.length + 1;
    if (line.trim() === '') continue;

    let kind: BlockKind = 'p';
    let number: string | undefined;
    let skip = 0;

    const heading = HEADING.exec(line);
    const ordered = ORDERED.exec(line);
    const bullet = BULLET.exec(line);
    if (heading) {
      kind = heading[1].length === 1 ? 'h1' : heading[1].length === 2 ? 'h2' : 'h3';
      skip = heading[0].length;
    } else if (ordered) {
      kind = 'oli';
      number = `${ordered[1]}.`;
      skip = ordered[0].length;
    } else if (bullet) {
      kind = 'li';
      skip = bullet[0].length;
    }

    const pieces = piecesOf(line.slice(skip), lineStart + skip, highlights);
    if (pieces.length > 0) blocks.push({ kind, number, pieces });
  }
  return blocks;
}

/** Parte el contenido de una línea por negritas (**) y por los límites de cada subrayado. */
function piecesOf(content: string, start: number, highlights: DocumentHighlight[]): Piece[] {
  const pieces: Piece[] = [];
  let bold = false;
  let at = 0;

  for (const part of content.split('**')) {
    const partStart = start + at;
    if (part.length > 0) pieces.push(...cut(part, partStart, bold, highlights));
    at += part.length + 2;
    bold = !bold;
  }
  return pieces;
}

function cut(text: string, start: number, bold: boolean, highlights: DocumentHighlight[]): Piece[] {
  const pieces: Piece[] = [];
  const end = start + text.length;
  let cursor = start;

  const overlapping = highlights
    .map((h, index) => ({ ...h, index }))
    .filter((h) => h.start < end && h.end > start)
    .sort((a, b) => a.start - b.start);

  for (const h of overlapping) {
    const from = Math.max(h.start, cursor);
    const to = Math.min(h.end, end);
    if (from >= to) continue;
    if (from > cursor) pieces.push({ text: text.slice(cursor - start, from - start), bold, mark: null });
    pieces.push({ text: text.slice(from - start, to - start), bold, mark: h.index });
    cursor = to;
  }
  if (cursor < end) pieces.push({ text: text.slice(cursor - start), bold, mark: null });
  return pieces;
}
