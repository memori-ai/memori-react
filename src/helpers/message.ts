import { Marked, marked, type MarkedExtension } from 'marked';
import DOMPurify from 'dompurify';
import { MAX_MSG_CHARS, MAX_MSG_WORDS } from './constants';
import {
  cleanUrl,
  escapeHTML,
  stripOutputTags,
  stripReasoningTags,
} from './utils';
import markedKatex from 'marked-katex-extension';
import markedExtendedTables from './markedExtendedTables';

const baseMarkedOptions: MarkedExtension = {
  async: false,
  gfm: true,
  breaks: true,
  pedantic: false,
  renderer: {
    link: ({
      href,
      title,
      text,
    }: {
      href: string | null;
      title?: string | null;
      text: string;
    }) => {
      const cleanHref = href ? cleanUrl(href) : null;

      if (cleanHref === null) {
        return text;
      }
      href = cleanHref;
      let out = '<a href="' + href + '"';
      if (title) {
        out += ' title="' + title + '"';
      }
      out += ' target="_blank" rel="noopener noreferrer">' + text + '</a>';
      return out;
    },
  },
};

const baseMarkedExtensions = () => [
  baseMarkedOptions,
  markedExtendedTables(),
];

marked.use(...baseMarkedExtensions());

// KaTeX resta su un'istanza separata: sul marked globale resterebbe attivo
// anche per i messaggi renderizzati senza formattazione matematica
const mathMarked = new Marked(...baseMarkedExtensions(), markedKatex({}));

// Domini senza schema: solo TLD in elenco, così nomi di file come genera.py o
// SKILL.md non diventano link. Gli URL con https:// o www. li gestisce marked.
const BARE_DOMAIN_TLDS =
  'com|it|ai|org|net|io|eu|app|dev|co|info|biz|uk|de|fr|es|ch';
const DOMAIN_LABEL = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
// Il carattere precedente esclude cg_academy.py, la parte dopo @ delle email e
// i percorsi; l'etichetta prima del TLD deve contenere una lettera (no 1.2.it)
const BARE_DOMAIN_RE = new RegExp(
  `(^|[^\\w.@/-])((?:${DOMAIN_LABEL}\\.)*(?=[a-z0-9-]*[a-z])${DOMAIN_LABEL}\\.(?:${BARE_DOMAIN_TLDS})(?![\\w-]|\\.[a-z0-9])(?:/[^\\s<]*[^\\s<.,;:!?)\\]'"])?)`,
  'gi'
);
const NO_LINKIFY_SELECTOR = 'a, code, pre, output, .katex';

// Oltre questa lunghezza, con plainTextIfLong, il testo non passa dal parser
// markdown: difesa contro parser o estensioni con costo super-lineare
export const MAX_MARKDOWN_CHARS = 20_000;

const linkifyBareDomains = (fragment: DocumentFragment) => {
  const doc = fragment.ownerDocument;
  const walker = doc.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement?.closest(NO_LINKIFY_SELECTOR)) {
      textNodes.push(node);
    }
  }

  textNodes.forEach(node => {
    const value = node.data;
    BARE_DOMAIN_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    let lastIndex = 0;
    let replacement: DocumentFragment | null = null;

    while ((match = BARE_DOMAIN_RE.exec(value)) !== null) {
      const domain = match[2];
      const href = cleanUrl(`https://${domain}`);
      if (href === null) continue;

      const domainStart = match.index + match[1].length;
      replacement ??= doc.createDocumentFragment();
      replacement.append(value.slice(lastIndex, domainStart));
      const link = doc.createElement('a');
      link.setAttribute('href', href);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
      link.textContent = domain;
      replacement.append(link);
      lastIndex = domainStart + domain.length;
    }

    if (replacement) {
      replacement.append(value.slice(lastIndex));
      node.replaceWith(replacement);
    }
  });
};

const sanitizeAndLinkify = (html: string) => {
  const fragment = DOMPurify.sanitize(html, {
    ADD_ATTR: ['target'],
    RETURN_DOM_FRAGMENT: true,
  });
  linkifyBareDomains(fragment);
  const container = fragment.ownerDocument.createElement('div');
  container.append(fragment);
  return container.innerHTML;
};

export const stripAttachmentTags = (value: string) =>
  value
    .replaceAll(
      /<document_attachment filename="([^"]+)" type="([^"]+)">([\s\S]*?)<\/document_attachment>/g,
      ''
    )
    .replaceAll(/<attachment_source>\s*[\s\S]*?\s*<\/attachment_source>/g, '')
    .replaceAll(/<attachment_link>\s*[\s\S]*?\s*<\/attachment_link>/g, '');

const ASSET_URL_RE = /https?:\/\/\S*\/api\/v\d+\/asset\/\S+/gi;

/**
 * Strips all internal document/attachment wrapper tags, output tags, AND bare asset URLs.
 * Use this for any user-facing text output (copy, export, tooltips, etc.).
 */
export const stripAllInternalTags = (value: string) =>
  stripOutputTags(stripAttachmentTags(value))
    .replace(/<\/?documents?\b[^>]*>/gi, '')
    .replace(/<documents?\b[^>]*\/>/gi, '')
    .replace(/<\/?attachments?\b[^>]*>/gi, '')
    .replace(/<attachments?\b[^>]*\/>/gi, '')
    .replace(ASSET_URL_RE, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export const needsTruncation = (message: string) => {
  return (
    message.length > MAX_MSG_CHARS || message.split(' ').length > MAX_MSG_WORDS
  );
};

export const truncateMessage = (message: string) => {
  let truncatedMessage = message;
  if (message.length > MAX_MSG_CHARS) {
    truncatedMessage = `${message.slice(0, MAX_MSG_CHARS)}\n<br />...`;
  }
  if (truncatedMessage.split(' ').length > MAX_MSG_WORDS) {
    truncatedMessage = truncatedMessage
      .split(' ')
      .slice(0, MAX_MSG_WORDS)
      .join(' ');
  }
  return truncatedMessage;
};

export const sanitizeMsg = (msg: string) =>
  DOMPurify.sanitize(msg, { ADD_ATTR: ['target'] });

export const renderMsg = (
  text: string,
  useMathFormatting = false,
  reasoningText = 'Reasoning...',
  showReasoning: boolean,
  { plainTextIfLong = false }: { plainTextIfLong?: boolean } = {}
): {
  text: string;
} => {
  try {
    if (plainTextIfLong && text.length > MAX_MARKDOWN_CHARS) {
      const plainText = stripOutputTags(
        stripReasoningTags(stripAttachmentTags(text.trim()))
      );
      return { text: `<p>${escapeHTML(plainText).replace(/\n/g, '<br>')}</p>` };
    }

    // Preprocessing del testo per gestire i delimitatori LaTeX
    let preprocessedText = text
      .trim()
      .replaceAll(
        /\[([^\]]+)\]\(([^\)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      .replaceAll(
        /<think.*?>(.*?)<\/think>/gs,
        showReasoning
          ? `<details class="memori-think"><summary>${reasoningText}</summary>$1</details>`
          : ''
      )
      .replaceAll(
        /<output\s+class\s*=\s*["\']memori-artifact["\'][^>]*data-mimetype\s*=\s*["\']([^"']+)["\'][^>]*>([\s\S]*?)(?:<\/output>|$)/gi,
        ''
      )
      // Preferred: data-action="update" on memori-artifact
      .replaceAll(
        /<output\s+class\s*=\s*["\']memori-artifact["\'][^>]*data-action\s*=\s*["\']update["\'][^>]*>([\s\S]*?)(?:<\/output>|$)/gi,
        ''
      )
      // data-action may appear before class
      .replaceAll(
        /<output\s+[^>]*data-action\s*=\s*["\']update["\'][^>]*class\s*=\s*["\'][^"']*memori-artifact[^"']*["\'][^>]*>([\s\S]*?)(?:<\/output>|$)/gi,
        ''
      )
      // Legacy class name
      .replaceAll(
        /<output\s+class\s*=\s*["\']memori-artifact-update["\'][^>]*>([\s\S]*?)(?:<\/output>|$)/gi,
        ''
      )
      .replaceAll(/```markdown([^```]+)```/g, '$1');

    preprocessedText = stripAttachmentTags(preprocessedText);

    // Correzione dei delimitatori LaTeX inconsistenti
    if (useMathFormatting) {
      preprocessedText = preprocessedText
        .replaceAll('($', '( $')
        .replaceAll(':$', ': $')
        .replaceAll('\frac', '\\frac')
        .replaceAll('\beta', '\\beta')
        .replaceAll('cdot', '\\cdot');

      // Normalizza tutti i delimitatori LaTeX per equazioni su linea separata
      // Da \\[ ... \\] o \\[ ... ] a $$ ... $$
      preprocessedText = preprocessedText.replace(
        /\\+\[(.*?)\\*\]/gs,
        (_, content) => {
          return `$$${content}$$`;
        }
      );

      // Gestione dei delimitatori [ ... ] che dovrebbero essere equazioni
      preprocessedText = preprocessedText.replace(
        /\[([^[\]]+?)\]/g,
        (match, content) => {
          // Verifica se sembra una formula matematica
          if (
            /[\\+a-z0-9_{}^=\-\+\*\/]+/i.test(content) &&
            !match.startsWith('[http') &&
            !match.includes('](')
          ) {
            return `$$${content}$$`;
          }
          return match; // Mantieni invariati i link e altre strutture
        }
      );
    }

    // Extract output tags before markdown processing to preserve their content as raw text
    const outputTags: string[] = [];
    let outputPlaceholder = 0;

    // Replace output tags with placeholders to prevent markdown parsing inside them
    preprocessedText = preprocessedText.replace(
      /(<output[^>]*>)([\s\S]*?)(<\/output>)/g,
      (_, openTag, content, closeTag) => {
        const placeholder = `<!--OUTPUT_PLACEHOLDER_${outputPlaceholder++}-->`;
        outputTags.push(`${openTag}${content}${closeTag}`);
        return placeholder;
      }
    );

    // Ensure proper separation after placeholders
    preprocessedText = preprocessedText.replace(
      /(<!--OUTPUT_PLACEHOLDER_\d+-->)\s*([^\s<\n-])/g,
      '$1\n\n$2'
    );

    // Ora procedi con il parsing markdown
    let parsedText = (useMathFormatting ? mathMarked : marked)
      .parse(preprocessedText)
      .toString()
      .trim();

    // Restore output tags from placeholders (after markdown processing)
    outputTags.forEach((tag, index) => {
      parsedText = parsedText.replace(
        `<!--OUTPUT_PLACEHOLDER_${index}-->`,
        tag
      );
    });

    parsedText = sanitizeAndLinkify(parsedText);

    // Clean up final text
    const finalText = parsedText
      .replace(/(<br>)+/g, '<br>')
      .replace(/<p><\/p>/g, '<br>')
      .replace(/<p><br><\/p>/g, '<br>');

    return { text: finalText };
  } catch (e) {
    console.error('Error rendering message:', e);
    return { text: sanitizeMsg(text) };
  }
};
