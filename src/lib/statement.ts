export interface StatementParts {
  lead: string;
  accent: string[];
}

function groupWords(words: string[], groups: number) {
  const size = Math.ceil(words.length / Math.min(groups, words.length));
  const chunks: string[] = [];
  for (let index = 0; index < words.length; index += size) chunks.push(words.slice(index, index + size).join(' '));
  return chunks;
}

/**
 * Splits one sentence for the accent sequence: the opening stays ink, the closing part is revealed in accent.
 * Several sentences keep all but the last as the lead; a single sentence is cut at its last comma, or in half.
 */
export function splitStatement(value: string): StatementParts {
  const text = value.trim().replace(/\s+/g, ' ');
  const sentences = text.split(/(?<=[.!?…])\s+/);
  let lead = '';
  let rest = text;
  if (sentences.length > 1) {
    rest = sentences[sentences.length - 1];
    lead = sentences.slice(0, -1).join(' ');
  } else {
    const comma = Math.max(text.lastIndexOf(', '), text.lastIndexOf('; '), text.lastIndexOf(': '));
    if (comma > 0) {
      lead = text.slice(0, comma + 1);
      rest = text.slice(comma + 2);
    } else {
      const words = text.split(' ');
      if (words.length > 1) {
        const half = Math.ceil(words.length / 2);
        lead = words.slice(0, half).join(' ');
        rest = words.slice(half).join(' ');
      }
    }
  }
  const phrases = rest.split(/(?<=[,;:])\s+/);
  const accent = phrases.length > 1 ? phrases : groupWords(rest.split(' '), 3);
  return { lead, accent };
}
