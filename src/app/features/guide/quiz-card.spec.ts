import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuideSource, QuizQuestion } from '../../core/models';
import { QuizCard, QuizMove } from './quiz-card';

const questions: QuizQuestion[] = [
  {
    question: '¿Cuál es el objetivo de la vigilancia comunitaria?',
    options: [
      { text: 'Vender medicamentos', why: 'No: la vigilancia no vende nada.' },
      { text: 'Reportar eventos de interés en salud pública', why: 'Sí: es su objetivo principal.' },
      { text: 'Reemplazar al hospital', why: 'No: la vigilancia complementa los servicios.' },
      { text: 'Cobrar cuotas', why: 'No: es una estrategia gratuita.' },
    ],
    correct: 1,
    source: 1,
  },
  {
    question: '¿Cada cuánto se consolidan los reportes?',
    options: [
      { text: 'Cada año', why: 'No: son mensuales.' },
      { text: 'Cada mes', why: 'Sí: se consolidan en boletines mensuales.' },
      { text: 'Nunca', why: 'No: sí se consolidan.' },
      { text: 'Cada década', why: 'No: son mensuales.' },
    ],
    correct: 1,
    source: null,
  },
];

const sources: GuideSource[] = [{ type: 'resources', id: '1', title: 'Guía de vigilancia', excerpt: 'Texto.' }];

describe('QuizCard', () => {
  let fixture: ComponentFixture<QuizCard>;
  let moves: QuizMove[];
  let repeated: number;

  const render = async () => {
    fixture = TestBed.createComponent(QuizCard);
    fixture.componentRef.setInput('questions', questions);
    fixture.componentRef.setInput('sources', sources);
    fixture.componentRef.setInput('topic', 'Vigilancia');
    moves = [];
    repeated = 0;
    fixture.componentInstance.moved.subscribe((move) => moves.push(move));
    fixture.componentInstance.again.subscribe(() => repeated++);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const radios = (el: HTMLElement) => [...el.querySelectorAll('input[type=radio]')] as HTMLInputElement[];
  const send = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button.send')!;
  const choose = async (index: number) => {
    radios(fixture.nativeElement)[index].click();
    await settle();
  };
  const click = async () => {
    send().click();
    await settle();
  };

  it('muestra una pregunta con sus cuatro opciones y no revela la respuesta', async () => {
    const el = await render();
    expect(el.querySelector('.question')?.textContent).toContain('objetivo de la vigilancia');
    expect(radios(el)).toHaveLength(4);
    expect(el.querySelector('.feedback')).toBeNull();
    expect(el.querySelector('.option.right')).toBeNull();
    expect(el.textContent).toContain('Pregunta 1 de 2');
  });

  it('no deja comprobar sin elegir una opción', async () => {
    await render();
    expect(send().disabled).toBe(true);
    await choose(0);
    expect(send().disabled).toBe(false);
  });

  it('al elegir bien dice por qué es correcta', async () => {
    const el = await render();
    await choose(1);
    await click();
    expect(el.querySelector('.feedback.good')?.textContent).toContain('¡Correcto!');
    expect(el.querySelector('.feedback')?.textContent).toContain('es su objetivo principal');
    expect(el.querySelector('.feedback')?.textContent).toContain('Fuente: «Guía de vigilancia»');
    expect(el.querySelector('.option.right')).not.toBeNull();
    expect(el.querySelector('.option.wrong')).toBeNull();
    expect(moves).toEqual(['feedback']);
  });

  it('al elegir mal explica el error y muestra cuál era la correcta', async () => {
    const el = await render();
    await choose(0);
    await click();
    const feedback = el.querySelector('.feedback.bad')?.textContent ?? '';
    expect(feedback).toContain('No es esa');
    expect(feedback).toContain('la vigilancia no vende nada');
    expect(feedback).toContain('La respuesta correcta es la B');
    expect(feedback).toContain('es su objetivo principal');
    expect(el.querySelector('.option.wrong')?.textContent).toContain('Vender medicamentos');
    expect(el.querySelector('.option.right')?.textContent).toContain('Reportar eventos');
  });

  it('bloquea las opciones después de comprobar', async () => {
    const el = await render();
    await choose(0);
    await click();
    expect(radios(el).every((r) => r.disabled)).toBe(true);
  });

  it('recorre las preguntas y al final cuenta los aciertos', async () => {
    const el = await render();
    await choose(1);
    await click(); // comprueba la primera: acierta
    expect(send().textContent).toContain('Siguiente pregunta');
    await click(); // pasa a la segunda
    expect(el.textContent).toContain('Pregunta 2 de 2');
    expect(el.querySelector('.feedback')).toBeNull();
    await choose(2);
    await click(); // falla la segunda
    expect(send().textContent).toContain('Ver mi resultado');
    await click();
    expect(el.querySelector('.result')).not.toBeNull();
    expect(el.querySelector('.score .num')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 de 2');
    expect(el.querySelectorAll('.recap li')).toHaveLength(2);
    expect(el.querySelector('.recap .bad')?.textContent).toContain('Correcta: Cada mes');
    expect(moves).toEqual(['feedback', 'question', 'feedback', 'result']);
  });

  it('permite pedir otro repaso al terminar', async () => {
    const el = await render();
    for (const pick of [1, 1]) {
      await choose(pick);
      await click();
      await click();
    }
    expect(el.querySelector('.score .num')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('2 de 2');
    await click();
    expect(repeated).toBe(1);
  });
});
