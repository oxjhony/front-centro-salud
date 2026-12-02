import { renderDocument } from './document-render';

const DOC = `# Diabetes tipo 2

## 4. Diagnóstico
Se confirma con estos criterios:

- **Glucosa en ayunas** de 126 mg/dL o más.
- **HbA1c** de 6,5 % o más.

1. Repetir la prueba.
`;

function range(needle: string, section: string | null = null) {
  const start = DOC.indexOf(needle);
  return { start, end: start + needle.length, section };
}

describe('renderDocument', () => {
  it('muestra encabezados y listas sin las marcas de Markdown', () => {
    const blocks = renderDocument(DOC, []);
    expect(blocks.map((b) => [b.kind, b.pieces.map((p) => p.text).join('')])).toEqual([
      ['h1', 'Diabetes tipo 2'],
      ['h2', '4. Diagnóstico'],
      ['p', 'Se confirma con estos criterios:'],
      ['li', 'Glucosa en ayunas de 126 mg/dL o más.'],
      ['li', 'HbA1c de 6,5 % o más.'],
      ['oli', 'Repetir la prueba.'],
    ]);
    expect(blocks[5].number).toBe('1.');
    expect(blocks[3].pieces[0]).toEqual({ text: 'Glucosa en ayunas', bold: true, mark: null });
  });

  it('subraya exactamente el texto indicado, aunque cruce una negrita', () => {
    const blocks = renderDocument(DOC, [range('Glucosa en ayunas** de 126 mg/dL')]);
    const marked = blocks.flatMap((b) => b.pieces).filter((p) => p.mark === 0);
    expect(marked.map((p) => p.text).join('')).toBe('Glucosa en ayunas de 126 mg/dL');
    expect(blocks[3].pieces.map((p) => p.text).join('')).toBe('Glucosa en ayunas de 126 mg/dL o más.');
  });

  it('un subrayado que abarca varias líneas marca cada una', () => {
    const blocks = renderDocument(DOC, [range('Se confirma con estos criterios:\n\n- **Glucosa en ayunas**')]);
    const marked = blocks.flatMap((b) => b.pieces).filter((p) => p.mark === 0);
    expect(marked.map((p) => p.text)).toEqual(['Se confirma con estos criterios:', 'Glucosa en ayunas']);
  });

  it('distingue los subrayados por su índice', () => {
    const blocks = renderDocument(DOC, [range('126 mg/dL'), range('6,5 %')]);
    const marks = blocks.flatMap((b) => b.pieces).filter((p) => p.mark !== null);
    expect(marks.map((p) => [p.mark, p.text])).toEqual([
      [0, '126 mg/dL'],
      [1, '6,5 %'],
    ]);
  });
});
