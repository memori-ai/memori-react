import {
  MAX_MARKDOWN_CHARS,
  renderMsg,
  sanitizeMsg,
  stripAttachmentTags,
  stripAllInternalTags,
} from './message';

describe('sanitizeMsg', () => {
  it('strips onerror from partner XSS img payload', () => {
    const payload =
      '<img src="immagine-inesistente.jpg" onerror="alert(\'XSS Eseguito!\')">';
    const result = sanitizeMsg(payload);
    expect(result).toBe('<img src="immagine-inesistente.jpg">');
    expect(result).not.toMatch(/onerror/i);
  });

  it('strips svg onload handlers', () => {
    const result = sanitizeMsg('<svg onload="alert(1)"></svg>');
    expect(result).not.toMatch(/onload/i);
  });
});

describe('renderMsg', () => {
  it('should render message with reasoning and output tag adjacent correctly', () => {
    const problematicText =
      '<think>L\'utente vuole che io elenchi i parametri dell\'ALBERO ESISTENTE.</think>\n\n<output class="rails-query" style="display:none">\nproject = Project.find("68d99b05783713e16737d32b")\n</output>\n\nRecupero tutti i 7 parametri dell\'ALBERO ESISTENTE...';

    const result = renderMsg(problematicText, false, 'Reasoning...', true);

    expect(result.text).toBe(
      '<details class="memori-think"><summary>Reasoning...</summary>L\'utente vuole che io elenchi i parametri dell\'ALBERO ESISTENTE.</details>\n\n<output class="rails-query" style="display:none">\nproject = Project.find("68d99b05783713e16737d32b")\n</output>\n\n<p>Recupero tutti i 7 parametri dell\'ALBERO ESISTENTE...</p>'
    );
  });

  it('keeps dollar amounts as text when math formatting is off, even after a message rendered with it on', () => {
    renderMsg('$$x^2$$', true, 'Reasoning...', false);

    const result = renderMsg(
      'Set $HOME$ first, then pay $5 and $10',
      false,
      'Reasoning...',
      false
    );

    expect(result.text).not.toMatch(/katex/);
    expect(result.text).toBe('<p>Set $HOME$ first, then pay $5 and $10</p>');
  });

  it('leaves math-like words untouched when math formatting is off', () => {
    const result = renderMsg(
      'Price (in $): see the cdot field',
      false,
      'Reasoning...',
      false
    );

    expect(result.text).toBe('<p>Price (in $): see the cdot field</p>');
  });

  it('typesets formulas when math formatting is on', () => {
    const result = renderMsg('$$x^2$$', true, 'Reasoning...', false);

    expect(result.text).toMatch(/katex/);
  });

  it('renders a ~64 KB escaped JSON message with source code in well under a second', () => {
    const pythonLine =
      'def save_skill(skill_name, file_path):\\n    with open(file_path, \\"r\\") as f:\\n        return {\\"skill_name\\": skill_name, \\"content\\": f.read()}\\n';
    const source = pythonLine.repeat(250);
    const logo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk_+M/'.repeat(
      400
    );
    const message = `DEAL-2026-0019: secondo check\n\n{\"tool\": \"skill_save\", \"args\": {\"file\": \"genera.py\", \"source\": \"${source}\", \"logo\": \"${logo}\"}}`;
    expect(message.length).toBeGreaterThan(60_000);

    const start = performance.now();
    renderMsg(message, false, 'Reasoning...', false);
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(1000);
  });

  it('links URLs with a scheme, www. addresses and emails', () => {
    const result = renderMsg(
      'See https://example.shop/path, www.example.org and info@memori.ai',
      false,
      'Reasoning...',
      false
    );

    expect(result.text).toContain('<a href="https://example.shop/path"');
    expect(result.text).toContain('<a href="http://www.example.org"');
    expect(result.text).toContain('<a href="mailto:info@memori.ai"');
  });

  it('links bare domains with a common TLD', () => {
    const result = renderMsg(
      'Visit memori.ai or aisuru.com/docs.',
      false,
      'Reasoning...',
      false
    );

    expect(result.text).toBe(
      '<p>Visit <a href="https://memori.ai" target="_blank" rel="noopener noreferrer">memori.ai</a> or <a href="https://aisuru.com/docs" target="_blank" rel="noopener noreferrer">aisuru.com/docs</a>.</p>'
    );
  });

  it.each([
    'Run genera.py now',
    'Read SKILL.md first',
    'Open cg_academy.py',
    'Pay with Ri.Ba',
    'Version 1.2.it is out',
    'Mail michele.parigi@memori.ai',
    'Edit src/memori.ai/config',
    'Use `memori.ai` here',
    '```\nfetch("aisuru.com/docs")\n```',
  ])('does not link file names, versions or code: %s', text => {
    const result = renderMsg(text, false, 'Reasoning...', false);

    expect(result.text).not.toMatch(/<a href="https:\/\//);
  });

  it('does not link domains inside formulas', () => {
    const result = renderMsg(
      '$$\\text{memori.ai}$$',
      true,
      'Reasoning...',
      false
    );

    expect(result.text).toMatch(/katex/);
    expect(result.text).not.toMatch(/<a href="https:\/\//);
  });

  it('renders very long text as escaped plain text when asked to', () => {
    const text = `**Title**\n<img src="x" onerror="alert(1)">\n${'a'.repeat(MAX_MARKDOWN_CHARS)}`;

    const result = renderMsg(text, false, 'Reasoning...', false, {
      plainTextIfLong: true,
    });

    expect(result.text).toBe(
      `<p>**Title**<br>&lt;img src="x" onerror="alert(1)"&gt;<br>${'a'.repeat(MAX_MARKDOWN_CHARS)}</p>`
    );
  });

  it('shows markdown links as typed in very long plain text', () => {
    const text = `See [docs](https://aisuru.com/docs)\n${'a'.repeat(MAX_MARKDOWN_CHARS)}`;

    const result = renderMsg(text, false, 'Reasoning...', false, {
      plainTextIfLong: true,
    });

    expect(result.text).toBe(
      `<p>See [docs](https://aisuru.com/docs)<br>${'a'.repeat(MAX_MARKDOWN_CHARS)}</p>`
    );
  });

  it('keeps markdown for very long text by default', () => {
    const text = `**Title**\n\n${'a'.repeat(MAX_MARKDOWN_CHARS)}`;

    const result = renderMsg(text, false, 'Reasoning...', false);

    expect(result.text).toContain('<strong>Title</strong>');
  });

  it('strips onerror from XSS img payload in rendered output', () => {
    const payload =
      '<img src="immagine-inesistente.jpg" onerror="alert(\'XSS Eseguito!\')">';
    const result = renderMsg(payload, false, 'Reasoning...', false);
    expect(result.text).not.toMatch(/onerror/i);
  });
});

describe('stripAttachmentTags', () => {
  it('strips <document_attachment> tags', () => {
    const input = 'hello <document_attachment filename="note.md" type="text/markdown">some content</document_attachment> world';
    expect(stripAttachmentTags(input)).toBe('hello  world');
  });

  it('strips <attachment_source> tags', () => {
    const input = 'before <attachment_source>\nhttps://example.com/file.txt\n</attachment_source> after';
    expect(stripAttachmentTags(input)).toBe('before  after');
  });

  it('strips <attachment_link> tags', () => {
    const input = 'before <attachment_link>\nhttps://example.com/file.txt\n</attachment_link> after';
    expect(stripAttachmentTags(input)).toBe('before  after');
  });

  it('returns the same string when no tags are present', () => {
    expect(stripAttachmentTags('plain text')).toBe('plain text');
  });
});

describe('stripAllInternalTags', () => {
  it('strips <document> wrapper tags', () => {
    expect(stripAllInternalTags('<document name="a.pdf">inner</document>'))
      .toBe('inner');
  });

  it('strips <documents> wrapper tags', () => {
    expect(stripAllInternalTags('<documents>inner</documents>'))
      .toBe('inner');
  });

  it('strips <attachment> wrapper tags', () => {
    expect(stripAllInternalTags('<attachment name="file.txt">inner</attachment>'))
      .toBe('inner');
  });

  it('strips <attachments> wrapper tags', () => {
    expect(stripAllInternalTags('<attachments>inner</attachments>'))
      .toBe('inner');
  });

  it('strips self-closing document tags', () => {
    expect(stripAllInternalTags('before <document src="x" /> after'))
      .toBe('before  after');
  });

  it('strips asset URLs', () => {
    const input = 'hello\n\nhttps://assets-staging.memori.ai/api/v2/asset/abc-123.md\n\nworld';
    expect(stripAllInternalTags(input)).toBe('hello\n\nworld');
  });

  it('strips multiple asset URLs on separate lines', () => {
    const input = 'content\n\nhttps://assets-staging.memori.ai/api/v2/asset/abc.md\n\nhttps://assets-staging.memori.ai/api/v2/asset/def.txt';
    expect(stripAllInternalTags(input)).toBe('content');
  });

  it('strips all tag types and asset URLs combined', () => {
    const input = [
      '<documents>',
      '<document name="note.md">',
      'User question here',
      '</document>',
      '</documents>',
      '<attachment_source>https://example.com/source</attachment_source>',
      '<attachment_link>https://example.com/link</attachment_link>',
      'https://assets-staging.memori.ai/api/v2/asset/file.md',
    ].join('\n');
    expect(stripAllInternalTags(input)).toBe('User question here');
  });

  it('collapses excessive blank lines after stripping', () => {
    const input = 'hello\n\n\n\n\nworld';
    expect(stripAllInternalTags(input)).toBe('hello\n\nworld');
  });

  it('returns empty string for input that is only tags', () => {
    expect(stripAllInternalTags('<documents></documents>')).toBe('');
  });

  it('handles empty string', () => {
    expect(stripAllInternalTags('')).toBe('');
  });

  it('strips output tags including their content', () => {
    expect(
      stripAllInternalTags(
        'We use DJI Mic Mini.\n<output class="memori-emotion">["gioia"]</output>'
      )
    ).toBe('We use DJI Mic Mini.');
  });
});
