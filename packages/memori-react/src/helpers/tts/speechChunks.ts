/**
 * Divide il testo in chunk di al massimo `maxLength` caratteri, spezzando sulle frasi.
 */
export function createSpeechChunks(
  text: string,
  maxLength: number = 800
): string[] {
  if (text.length <= maxLength) {
    return [text];
  }

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    const sentenceWithPunct = sentence.trim() + '.';
    if (
      (currentChunk + sentenceWithPunct).length > maxLength &&
      currentChunk.length > 0
    ) {
      chunks.push(currentChunk.trim());
      currentChunk = sentenceWithPunct + ' ';
    } else {
      currentChunk += sentenceWithPunct + ' ';
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}
