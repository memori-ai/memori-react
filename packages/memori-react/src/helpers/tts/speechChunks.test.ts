import { createSpeechChunks } from './speechChunks';

describe('createSpeechChunks', () => {
  it('returns the text unchanged when it fits in one chunk', () => {
    expect(
      createSpeechChunks('Gira a destra. Se vuoi, prosegui.', 500)
    ).toEqual(['Gira a destra. Se vuoi, prosegui.']);
  });

  it('keeps a space after the period between the first two sentences of a new chunk', () => {
    const text =
      'Gira a destra. Se vuoi, prosegui fino alla struttura. Altrimenti, torna indietro. Grazie.';

    expect(createSpeechChunks(text, 60)).toEqual([
      'Gira a destra. Se vuoi, prosegui fino alla struttura.',
      'Altrimenti, torna indietro. Grazie.',
    ]);
  });
});
