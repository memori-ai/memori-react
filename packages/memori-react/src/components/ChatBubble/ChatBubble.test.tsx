import React from 'react';
import { render, screen } from '@testing-library/react';
import ChatBubble from './ChatBubble';
import {
  memori,
  tenant,
  sessionID,
  instructionProposals,
} from '../../mocks/data';
import { INSTRUCTION_PROPOSAL_MIME_TYPE } from '../../helpers/constants';

jest.mock(
  '../MemoriArtifactSystem/components/ArtifactHandler/ArtifactHandler',
  () => () => null
);

it('renders ChatBubble unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with initial msg unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: true,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders login and session resume as a status tag', () => {
  const { container, rerender } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={
        {
          fromUser: false,
          text: '',
          initial: 'nzambello has successfully logged in',
          contextVars: { LOGIN_STATUS: 'success' },
        } as never
      }
    />
  );

  const status = screen.getByRole('status');
  expect(status).toHaveClass('memori-chat--bubble-status-message');
  expect(status).toHaveClass('memori-chat--bubble-status-message--success');
  expect(status).toHaveTextContent('nzambello has successfully logged in');
  expect(
    container.querySelector('.memori-chat--bubble-status-message-check')
  ).toBeInTheDocument();
  expect(
    container.querySelector('.memori-chat--bubble-container')
  ).not.toBeInTheDocument();

  rerender(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={
        {
          fromUser: false,
          text: '',
          emitter: 'system',
          initial: 'Session expired, reopening session',
        } as never
      }
    />
  );

  const resumeStatus = screen.getByRole('status');
  expect(resumeStatus).toHaveTextContent('Session expired, reopening session');
  expect(resumeStatus).not.toHaveClass(
    'memori-chat--bubble-status-message--success'
  );
});

it('renders ChatBubble with user msg unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with user msg with newlines unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet.\nTurpis a, pretium condimentum dolor.\n\n[Vedi altro](https://memori.ai)',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('keeps user messages as plain text (does not render markdown)', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        text: 'Serve:\n\n- URL del **webhook**\n- Esempio di `POST`',
        initial: false,
      }}
    />
  );

  const content = container.querySelector(
    '.memori-chat--user-bubble .memori-chat--bubble-content'
  );
  expect(content?.querySelector('ul')).toBeNull();
  expect(content?.querySelector('strong')).toBeNull();
  expect(content?.querySelector('code')).toBeNull();
  expect(content?.innerHTML).toContain('**webhook**');
  expect(content?.innerHTML).toContain('`POST`');
});

it('shows copy button for user messages', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        text: 'Mostra i pulsanti copia sul messaggio utente.',
        initial: false,
      }}
    />
  );

  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with copy disabled unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
      showCopyButton={false}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with msg generated by AI unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        generatedByAI: true,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders the generatedByAI mark as a static icon, not a button', () => {
  render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'AI generated reply',
        initial: false,
        generatedByAI: true,
      }}
    />
  );

  const mark = screen.getByLabelText('generatedByAI');
  expect(mark.tagName).not.toBe('BUTTON');
  expect(mark.closest('button')).toBeNull();
});

it('renders ChatBubble with translation and original unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showTranslationOriginal={true}
      message={{
        fromUser: false,
        text: 'Hello, this is a translated text so you can talk to me in different languages',
        initial: false,
        translatedText:
          'Ciao, questo è un testo tradotto in modo che tu possa parlarmi in diverse lingue',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with msg from BoE expert unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={{
        ...memori,
        enableBoardOfExperts: true,
      }}
      tenant={tenant}
      sessionID={sessionID}
      apiUrl="https://backend.memori.ai"
      experts={[
        {
          expertID: '9b0a2913-d3d8-4e98-a49d-6e1c99479e1b',
          name: 'Expert name',
          description: 'Expert description',
          expertMemoriID: '9b0a2913-d3d8-4e98-a49d-6e1c99479e1b',
          expertBaseURL: 'https://engine.memori.ai',
        },
      ]}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        generatedByAI: true,
        emitter: 'Expert name',
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with debug button unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showFunctionCache
      message={{
        fromUser: false,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        generatedByAI: true,
        media: [
          {
            mediumID: 'c6851968-5d4d-409a-ae75-f22ec077efcd',
            mimeType: 'text/plain',
            content: 'Lorem ipsum dolor sit amet',
            title: 'Function Cache Lorem ispum',
            properties: {
              functionCache: true,
            },
          },
        ],
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble from user with avatar unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      user={{ avatarURL: 'https://picsum.photos/200' }}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble from user with custom avatar unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      userAvatar="https://picsum.photos/200"
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble from user with avatar as react element unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      user={{ avatarURL: 'https://picsum.photos/200' }}
      userAvatar={<span>USER</span>}
      message={{
        fromUser: true,
        text: 'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
        translatedText:
          'Proin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with output code unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.\n\n```markdown\n# titolo\n```\n\nSed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\n<output class="memori-output">{ "data": [ 0, 1, 2 ] }</output>',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with reasoning unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: '<think>Lorem ipsum is a dummy or placeholder text commonly used in graphic design, publishing, and web development. Its purpose is to permit a page layout to be designed, independently of the copy that will subsequently populate it, or to demonstrate various fonts of a typeface without meaningful text that could be distracting. More at WikipediaDicta sequi dignissimos quis earum. Quis vel sint voluptas eos ex assumenda. Similique sed modi deleniti et ut quas cumque. Quaerat quis labore ut asperiores aliquid. Voluptatem similique nostrum neque culpa. Ex et iste voluptas est itaque aut aliquam. Qui error perspiciatis aut fuga maiores sint aut aspernatur. Veritatis ipsam iure voluptas asperiores consequuntur unde consequatur vitae. Sequi doloremque inventore reiciendis doloremque voluptates. Quidem repellendus id maxime. Fuga autem quam reiciendis provident in ad. Quia ut nihil voluptate voluptas ipsa porro. Magnam assumenda earum ipsam quisquam aut perspiciatis officiis. Et totam deleniti sed quisquam repellat. Ducimus nostrum voluptatem deleniti sed. Et accusamus temporibus occaecati. Est explicabo vel eum animi deleniti. Qui vel totam est officiis ducimus eligendi iure. Impedit eum ipsa omnis qui dolorem nobis at inventore. Aliquid aliquam esse neque ut vel magni accusamus. Et quia quas consectetur. Dolor dolorum sunt aut enim et quam ut expedita. Quia ut odio totam mollitia. Qui tempore quia quaerat quis enim. Numquam quasi maiores ipsa qui illo. Ea iste iure in corporis non nihil molestias quisquam. Sed suscipit esse dolorem omnis dolore aut. Enim eos id eligendi doloremque.</think>\nProin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with reasoning shown unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showReasoning
      message={{
        fromUser: false,
        text: '<think>Lorem ipsum is a dummy or placeholder text commonly used in graphic design, publishing, and web development. Its purpose is to permit a page layout to be designed, independently of the copy that will subsequently populate it, or to demonstrate various fonts of a typeface without meaningful text that could be distracting. More at WikipediaDicta sequi dignissimos quis earum. Quis vel sint voluptas eos ex assumenda. Similique sed modi deleniti et ut quas cumque. Quaerat quis labore ut asperiores aliquid. Voluptatem similique nostrum neque culpa. Ex et iste voluptas est itaque aut aliquam. Qui error perspiciatis aut fuga maiores sint aut aspernatur. Veritatis ipsam iure voluptas asperiores consequuntur unde consequatur vitae. Sequi doloremque inventore reiciendis doloremque voluptates. Quidem repellendus id maxime. Fuga autem quam reiciendis provident in ad. Quia ut nihil voluptate voluptas ipsa porro. Magnam assumenda earum ipsam quisquam aut perspiciatis officiis. Et totam deleniti sed quisquam repellat. Ducimus nostrum voluptatem deleniti sed. Et accusamus temporibus occaecati. Est explicabo vel eum animi deleniti. Qui vel totam est officiis ducimus eligendi iure. Impedit eum ipsa omnis qui dolorem nobis at inventore. Aliquid aliquam esse neque ut vel magni accusamus. Et quia quas consectetur. Dolor dolorum sunt aut enim et quam ut expedita. Quia ut odio totam mollitia. Qui tempore quia quaerat quis enim. Numquam quasi maiores ipsa qui illo. Ea iste iure in corporis non nihil molestias quisquam. Sed suscipit esse dolorem omnis dolore aut. Enim eos id eligendi doloremque.</think>\nProin libero ante, dignissim sit amet turpis a, pretium condimentum dolor.',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders a collapsible reasoning block instead of think tags', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showReasoning
      message={{
        fromUser: false,
        text: '<think>The user said hello.</think>\nHello there.',
        initial: false,
      }}
    />
  );

  const trigger = screen.getByRole('button', { name: /thought/i });
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(container.querySelector('.memori-reasoning')).toBeInTheDocument();
  expect(
    container.querySelector('details.memori-think')
  ).not.toBeInTheDocument();
  expect(
    container.querySelector('.memori-chat--bubble-content')
  ).toHaveTextContent('Hello there.');
  expect(
    container.querySelector('.memori-chat--bubble-content')
  ).not.toHaveTextContent('The user said hello.');
});

it('expands streaming reasoning and keeps it out of the answer bubble', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showReasoning
      message={{
        fromUser: false,
        text: '<think>Still working through the request',
        initial: false,
      }}
    />
  );

  expect(screen.getByRole('button', { name: /thinking/i })).toHaveAttribute(
    'aria-expanded',
    'true'
  );
  expect(
    container.querySelector('.memori-chat--bubble')
  ).not.toBeInTheDocument();
  expect(container).toHaveTextContent('Still working through the request');
});

it('strips unclosed think tags when reasoning is hidden', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: '<think>Should not appear in the answer',
        initial: false,
      }}
    />
  );

  expect(container.querySelector('.memori-reasoning')).not.toBeInTheDocument();
  expect(container).not.toHaveTextContent('Should not appear in the answer');
});

it('renders ChatBubble with markdown unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: '## Test\n\nEcco tutte le possibili personalizzazioni che puoi applicare:\n\n- **Colletto**:\n - Girocollo\n - Scollo a V\n\n- **Manica**:\n - Manica Lunga\n - Manica Corta\n\n- **Taglia**:\n - XS\n - S\n - M\n - L\n - XL\n - XXL\n - 3XL\n\n- **Posizione Stampa**:\n - Fronte Petto\n - Retro Schiena\n - Fronte DX\n - Fronte SX\n\n- **Generazione Immagine**:\n - Prompt generazione immagine\n\nSeleziona le personalizzazioni che desideri applicare.\n\n[Vedi altro](https://memori.ai)',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with markdown and breakline unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: "Per l'avvio di una progettualità è necessario fornire le seguenti informazioni:\n- Natura dell'esigenza progettuale e obiettivi\n- Descrizione del progetto\n- Prima identificazione delle risorse necessarie\n- Costi stimati\n- Benefici attesi\n- Rischi identificati.",
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with markdown code unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.\n\n```markdown\n# titolo\n```\n\nSed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with markdown table unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.\n\n| Header 1 | Header 2 | Header 3 |\n| -------- | -------- | -------- |\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n\nSed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        initial: false,
      }}
    />
  );
  const table = container.querySelector('table');
  expect(table).toHaveClass('memori-table');
  expect(table).not.toHaveClass('memori--table', 'memori--table--compact');
  expect(table?.parentElement).toHaveClass('memori-table-scroll');
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math but disabled unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting={false}
      message={{
        fromUser: false,
        text: `Per calcolare l'ipotenusa di un triangolo rettangolo, puoi usare il Teorema di Pitagora. Il teorema afferma che in un triangolo rettangolo, il quadrato dell'ipotenusa (la lato opposto all'angolo retto) è uguale alla somma dei quadrati degli altri due lati.\n\nLa formula è:\n\n\\[ c = \\sqrt{a^2 + b^2} \\]\n\nDove:\n- $c$ è l'ipotenusa.\n- $a$ e $ b $ sono i due cateti del triangolo.\n\n### Passaggi per il Calcolo\n\n1. **Misura o identifica i cateti $ a $ e $ b $**:\n   I cateti sono i due lati che formano l'angolo retto.\n\n2. **Calcola i quadrati dei cateti**:\n   Eleva al quadrato entrambe le misure dei cateti: $ a^2 $ e $ b^2 $.\n\n3. **Somma i quadrati dei cateti**:\n   Somma i risultati ottenuti: $ a^2 + b^2 $.\n\n4. **Calcola la radice quadrata della somma**:\n   Prendi la radice quadrata della somma per trovare l'ipotenusa: $ c = \\sqrt{a^2 + b^2} $.\n\n### Esempio di Calcolo\n\nSupponiamo di avere un triangolo rettangolo con i cateti di lunghezza 3 cm e 4 cm.\n\n1. **Cateto $ a $**: 3 cm\n2. **Cateto $ b $**: 4 cm\n\nUsiamo la formula:\n\n\\[ c = \\sqrt{a^2 + b^2} \\]\n\n\\[ c = \\sqrt{(3 \\, \\text{cm})^2 + (4 \\, \\text{cm})^2} \\]\n\n\\[ c = \\sqrt{9 \\, \\text{cm}^2 + 16 \\, \\text{cm}^2} \\]\n\n\\[ c = \\sqrt{25 \\, \\text{cm}^2} \\]\n\n\\[ c = 5 \\, \\text{cm} \\]\n\nQuindi, l'ipotenusa del triangolo è di 5 cm.`,
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math 1 unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        text: `Per calcolare l'ipotenusa di un triangolo rettangolo, puoi usare il Teorema di Pitagora. Il teorema afferma che in un triangolo rettangolo, il quadrato dell'ipotenusa (la lato opposto all'angolo retto) è uguale alla somma dei quadrati degli altri due lati.\n\nLa formula è:\n\n\\[ c = \\sqrt{a^2 + b^2} \\]\n\nDove:\n- $c$ è l'ipotenusa.\n- $a$ e $ b $ sono i due cateti del triangolo.\n\n### Passaggi per il Calcolo\n\n1. **Misura o identifica i cateti $ a $ e $ b $**:\n   I cateti sono i due lati che formano l'angolo retto.\n\n2. **Calcola i quadrati dei cateti**:\n   Eleva al quadrato entrambe le misure dei cateti: $ a^2 $ e $ b^2 $.\n\n3. **Somma i quadrati dei cateti**:\n   Somma i risultati ottenuti: $ a^2 + b^2 $.\n\n4. **Calcola la radice quadrata della somma**:\n   Prendi la radice quadrata della somma per trovare l'ipotenusa: $ c = \\sqrt{a^2 + b^2} $.\n\n### Esempio di Calcolo\n\nSupponiamo di avere un triangolo rettangolo con i cateti di lunghezza 3 cm e 4 cm.\n\n1. **Cateto $ a $**: 3 cm\n2. **Cateto $ b $**: 4 cm\n\nUsiamo la formula:\n\n\\[ c = \\sqrt{a^2 + b^2} \\]\n\n\\[ c = \\sqrt{(3 \\, \\text{cm})^2 + (4 \\, \\text{cm})^2} \\]\n\n\\[ c = \\sqrt{9 \\, \\text{cm}^2 + 16 \\, \\text{cm}^2} \\]\n\n\\[ c = \\sqrt{25 \\, \\text{cm}^2} \\]\n\n\\[ c = 5 \\, \\text{cm} \\]\n\nQuindi, l'ipotenusa del triangolo è di 5 cm.`,
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math 2 unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        text: "Per calcolare le resistenze dei materiali per le verifiche rispetto ad azioni antropiche e ambientali secondo la Specifica Tecnica ST-VAL4, si procede in questo modo:\n\n1. **Determinazione della resistenza dei materiali:**\n   La resistenza dei materiali da utilizzare nelle verifiche accurate si determina a partire dalle indagini sull’opera. La caratterizzazione deve essere distinta per tutti i materiali presenti nell'opera, in accordo con la ST-PI. Le resistenze per verifiche rispetto ad azioni antropiche come i carichi da traffico e le azioni ambientali sono definite dalle LG20. Questo include la distinzione rispetto a quelle utilizzate per le azioni sismiche, come dettagliato dalle NTC18 e CIR19  .\n\n2. **Calcolo della resistenza:**\n   Il valore della resistenza dei materiali $ f_d $ da utilizzare nelle verifiche per carichi gravitazionali si ottiene mediante la seguente espressione:\n\n   \\[\n   f_d = \\min \\left( \\frac{f_m}{FC \\cdot \\gamma_M}, \\frac{f_k}{FC} \\right)\n   \\]\n\n   Dove:\n   - $ f_m $ è il valor medio della resistenza valutato dai risultati delle prove effettuate sui campioni prelevati in situ;\n   - $ f_k $ è la resistenza caratteristica calcolata sulla base dei risultati delle prove sui campioni prelevati in situ;\n   - $ FC $ è il Fattore di Confidenza associato al Livello di Conoscenza raggiunto;\n   - $ \\gamma_M $ è il fattore parziale di sicurezza del materiale   .\n\n3. **Caratterizzazione dei materiali:**\n   I valori medi, caratteristici e di progetto delle resistenze a compressione e trazione per il calcestruzzo, e delle resistenze a snervamento per l’acciaio ordinario sono determinati a partire dai risultati delle prove. Specifiche espressioni e metodi sono forniti per diversi materiali nell'Appendice 13 della ST-VAL4  .\n\n4. **Stima della resistenza da prove non distruttive:**\n   Per valutare le resistenze dei materiali, si possono anche utilizzare prove non distruttive come le prove SonReb per il calcestruzzo e le prove di durezza per l'acciaio ordinario e armonico. Formulazioni specifiche per queste prove si trovano in Appendice al §13.1 della ST-VAL4 .\n\n5. **Analisi dei risultati delle indagini:**\n   Gli esiti delle prove devono essere attentamente analizzati per confermare le caratteristiche originarie o rilevare eventuali decadimenti del materiale. Questo processo include anche l'identificazione delle cause di dispersione significative nei risultati delle prove  .\n\nSeguendo questi passaggi, si ottiene una stima accurata delle resistenze dei materiali che possono essere utilizzate per le verifiche di sicurezza rispetto ad azioni antropiche e ambientali.",
        initial: false,
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math 3 unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        initial: false,
        text: "Ok. \n\nPer calcolare l'urto su barriere metalliche, il documento *\"Ponti, viadotti e cavalcavia - Specifica Tecnica per la redazione delle Verifiche Accurate di sicurezza di Livello 4 (ST-VAL4)\"* fornisce un metodo specifico. Ecco l'iter riassunto:\n\n1. **Determinazione del sistema di forze orizzontali:** Partendo dal momento di plasticizzazione del montante (§5.1.3.10 delle NTC18). La forza orizzontale che plasticizza il montante può essere determinata con riferimento alla resistenza caratteristica degli elementi strutturali principali della barriera.\n\n2. **Quota di applicazione della forza:** La forza orizzontale deve essere applicata ad una quota h, che è il minimo tra (altezza della barriera - 0,10 m) e 1,00 m.\n\n3. **Amplificazione delle forze orizzontali:** Per il dimensionamento dell'impalcato, le forze orizzontali sono amplificate di un fattore di 1,50, e il coefficiente parziale di sicurezza per la combinazione di carico agli SLU per l’urto di veicolo in svio è assunto unitario.\n\n4. **Calcolo della massima azione tagliante:** Alla base del montante (estradosso cordolo):\n\n    \\[\n    F_{\\text{urto}} = \\frac{M_{\\text{pl}}}{h^*}\n    \\]\n\n    Dove:\n    - $M_{\\text{pl}}$ è il momento plastico calcolato con la resistenza caratteristica.\n    - $h^* = h - h_R - h_C$\n    - $h$ è pari all’altezza della forza di urto sulla superficie di rotolamento (1.00 m), $h_B$ è l’altezza della forza rispetto all’estradosso del cordolo, $h_C$ è l’altezza del cordolo, e $h_R$ è l’altezza dell’irrigidimento del nodo e della piastra di base.\n\n5. **Determinazione del momento trasferito all’estradosso del cordolo:**\n\n    \\[\n    M_{\\text{urto}} = F_{\\text{urto}} \\cdot h_B = M_{\\text{pl}} \\cdot \\left(1 + \\frac{h_R}{h^*}\\right)\n    \\]\n\n6. **Amplificazione per le incertezze:** Il valore caratteristico è amplificato di un fattore parziale pari a 1,50 per tenere conto delle incertezze e possibili deformabilità della lamiera irrigidita.\n\n7. **Considerazione della plasticizzazione:** Nel caso di barriere ordinarie, si considera la piena plasticizzazione di tre montanti consecutivi a seguito dell’urto, salvo diversa valutazione motivata.\n\n8. **Normative alternative:** In assenza di informazioni, si può fare riferimento al valore normativo della forza d’urto di 100 kN (NTC18) da collocarsi a 100 mm sotto la sommità dell’elemento o 1,0 m sopra il livello del piano di marcia【4:0†source】【4:1†source】【4:4†source】【4:9†source】【4:5†source】. \n\nPer ulteriori dettagli o chiarimenti, puoi consultare la sezione del documento ST-VAL4 o scrivere a anna.sganzerla@tecneautostrade.it.",
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math 4 unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        initial: false,
        text: "Per calcolare l'urto su barriere metalliche, è necessario considerare diversi fattori come la massa del veicolo, la velocità dell'impatto, l'angolo di impatto e le caratteristiche della barriera stessa. Di seguito è riportata una descrizione generale del processo di calcolo:\n\n1. **Determinazione dei parametri dell'urto:**\n - **Massa del veicolo (m):** La massa del veicolo che colpisce la barriera.\n - **Velocità dell'impatto (v):** La velocità del veicolo al momento dell'impatto.\n - **Angolo di impatto (θ):** L'angolo con cui il veicolo colpisce la barriera.\n\n2. **Calcolo dell'energia cinetica:**\n L'energia cinetica del veicolo al momento dell'impatto è data dalla formula:\n \\[\n E_k = \\frac{1}{2} m v^2\n \\]\n dove $E_k$ è l'energia cinetica, $m$ è la massa del veicolo e $v$ è la velocità del veicolo.\n\n3. **Calcolo della forza d'impatto:**\n La forza d'impatto può essere calcolata considerando la decelerazione del veicolo e il tempo di contatto con la barriera. Una formula semplificata per la forza d'impatto $F$ è:\n \\[\n F = \\frac{m \\Delta v}{\\Delta t}\n \\]\n dove $ \\Delta v $ è la variazione di velocità (che può essere considerata uguale alla velocità iniziale \\(v\\) se il veicolo si ferma completamente), e $ \\Delta t $ è il tempo di contatto.\n\n4. **Considerazioni sulla barriera:**\n Le barriere metalliche sono progettate per assorbire energia e ridurre la forza trasmessa ai veicoli e agli occupanti. La capacità di assorbimento dell'energia della barriera dipende dal materiale, dalla geometria e dalla costruzione della barriera stessa.\n\n5. **Normative e standard:**\n È importante seguire le normative e gli standard specifici per la progettazione e il calcolo delle barriere di sicurezza. Questi possono variare a seconda del paese e dell'applicazione specifica (ad esempio, autostrade, ponti, ecc.).\n\nPer calcoli più dettagliati e specifici, si consiglia di consultare le normative tecniche locali e di utilizzare software di simulazione specializzati che possono prendere in considerazione tutti i fattori rilevanti.",
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with complex markdown and math 5 unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        initial: false,
        text: "Per calcolare l'ipotenusa di un triangolo rettangolo, puoi utilizzare il teorema di Pitagora. La formula è:\n\n\\\\[ c = \\\\sqrt{a^2 + b^2} \\\\]\n\nDove:\n- \\\\( c \\\\) è l'ipotenusa,\n- \\\\( a \\\\) e \\\\( b \\\\) sono i due cateti del triangolo.\n\nAd esempio, se hai un triangolo con i cateti di lunghezza 3 e 4, l'ipotenusa sarà:\n\n\\\\[ c = \\\\sqrt{3^2 + 4^2} = \\\\sqrt{9 + 16} = \\\\sqrt{25} = 5 \\\\]\n\nSe hai altre domande o dubbi, sono qui per aiutarti!",
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('renders ChatBubble with reasoning and output and markdown unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      useMathFormatting
      message={{
        fromUser: false,
        initial: false,
        text: '<think>L\'utente vuole che io elenchi i parametri dell\'ALBERO ESISTENTE. Devo fare una Rails Query per recuperare tutti i parametri specifici di questo oggetto dal project snapshot.</think>\n\n<output class="rails-query" style="display:none">\nproject = Project.find("68d99b05783713e16737d32b")\nsnapshot = project.project_snapshots.where(:total_objects.gt => 0).order(snapshot_date: :desc).first\n\noggetto = snapshot.technical_objects_data.find { |obj| obj["object_definition"] == "ALBERO ESISTENTE" }\nparametri = snapshot.parameters_data.select { |p| p["technical_object_id"] == oggetto["id"] }\n\nrisultato = parametri.map do |p|\n {\n categoria: p["category"],\n parametro: p["parameter_name"],\n nome_ifc: p["ifc_parameter_name"],\n unita_misura: p["measurement_unit"],\n tipo: p["parameter_type"],\n descrizione: p["description"],\n esempio: p["example"],\n loi_b: p["loi_b"],\n loi_c: p["loi_c"],\n loi_d: p["loi_d"],\n loi_e: p["loi_e"],\n loi_f: p["loi_f"],\n loi_g: p["loi_g"],\n pset: p["pset"]\n }\nend\n\n{ status: \'success\', data: { oggetto: oggetto, parametri: risultato }, count: risultato.size }\n</output>\n\nRecupero tutti i 7 parametri dell\'ALBERO ESISTENTE...',
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

it('uses the adjacent attachment link for document media', () => {
  const attachmentUrl = 'https://assets.example.com/report.docx';
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        initial: false,
        text: [
          '<document_attachment filename="report.docx" type="application/vnd.openxmlformats-officedocument.wordprocessingml.document">',
          '</document_attachment>',
          `<attachment_link>${attachmentUrl}</attachment_link>`,
        ].join('\n'),
      }}
    />
  );

  expect(
    container.querySelector(`a[href="${attachmentUrl}"]`)
  ).toBeInTheDocument();
});

it('shows HTML file attachments as HTML, not Link', () => {
  render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        initial: false,
        text: 'check this html file',
        media: [
          {
            mediumID: 'u-html-1',
            mimeType: 'text/html',
            title: 'page.html',
            url: 'https://assets.example.com/page.txt',
            content: '<html><body>Hi</body></html>',
            properties: { isAttachedFile: true },
          },
        ],
      }}
    />
  );

  expect(screen.getByText('page.html')).toBeInTheDocument();
  expect(screen.getByText('HTML')).toBeInTheDocument();
  expect(screen.queryByText('Link')).not.toBeInTheDocument();
});

it('groups user attachments in a strip with the message bubble', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: true,
        initial: false,
        text: 'test',
        media: [
          {
            mediumID: 'u-pdf-1',
            mimeType: 'application/pdf',
            title: 'checklist.pdf',
            url: 'https://example.com/checklist.pdf',
          },
        ],
      }}
    />
  );

  const userBlock = container.querySelector('.memori-chat--user-block');
  const strip = container.querySelector('.memori-chat--attachment-strip');
  expect(userBlock).toBeInTheDocument();
  expect(strip).toBeInTheDocument();
  expect(userBlock?.contains(strip)).toBe(true);
  expect(
    userBlock?.querySelector('.memori-chat--user-bubble')
  ).toBeInTheDocument();
  expect(screen.getByText('PDF')).toBeInTheDocument();
});

it('groups agent attachments in a strip with the message bubble', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        initial: false,
        text: 'Here is the file.',
        media: [
          {
            mediumID: 'a-pdf-1',
            mimeType: 'application/pdf',
            title: 'report.pdf',
            url: 'https://example.com/report.pdf',
          },
        ],
      }}
    />
  );

  const messageRow = container.querySelector(
    '.memori-chat--bubble-message-row'
  );
  const shell = container.querySelector('.memori-chat--bubble-shell');
  const strip = container.querySelector('.memori-chat--attachment-strip');
  expect(strip).toBeInTheDocument();
  expect(messageRow?.contains(strip)).toBe(true);
  expect(shell?.contains(strip)).toBe(true);
  expect(
    container.querySelector(
      '.memori-chat--bubble-container > .memori-media-widget'
    )
  ).not.toBeInTheDocument();
  expect(screen.getByText('PDF')).toBeInTheDocument();
});

it('hides timestamps when showDates is false even if a timestamp is present', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Hello from the agent.',
        timestamp: '2021-03-01T12:00:05.000Z',
      }}
    />
  );

  expect(
    container.querySelector(
      '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
    )
  ).not.toBeInTheDocument();
});

it('shows formatted time without seconds in the bubble addon when showDates is true', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showDates
      message={{
        fromUser: false,
        text: 'Hello from the agent.',
        timestamp: '2021-03-01T12:00:05.000Z',
      }}
    />
  );

  const timestamp = container.querySelector('.memori-chat--bubble-timestamp');
  expect(timestamp).toBeInTheDocument();
  expect(timestamp?.textContent).toMatch(/\d{2}:\d{2}/);
  expect(timestamp?.textContent).not.toMatch(/\d{2}:\d{2}:\d{2}/);
  expect(timestamp?.textContent).not.toMatch(/\d{2}\/\d{2}\/\d{4}/);
});

it('shows timestamps on user messages when showDates is true', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showDates
      message={{
        fromUser: true,
        text: 'Hello from the user.',
        timestamp: '2021-03-01T12:01:00.000Z',
      }}
    />
  );

  const timestamp = container.querySelector(
    '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
  );
  expect(timestamp).toBeInTheDocument();
  expect(timestamp?.textContent).toMatch(/\d{2}:\d{2}/);
});

it('shows timestamps in the chatlog panel when showDates is true', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showDates
      isChatlogPanel
      message={{
        fromUser: false,
        text: 'Hello from history.',
        timestamp: '2021-03-01T12:00:00.000Z',
      }}
    />
  );

  expect(
    container.querySelector(
      '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
    )
  ).toBeInTheDocument();
});

it('does not crash when showDates is true but the timestamp is invalid', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      showDates
      message={{
        fromUser: false,
        text: 'Hello from the agent.',
        timestamp: 'not-a-real-date',
      }}
    />
  );

  expect(
    container.querySelector(
      '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
    )
  ).not.toBeInTheDocument();
  expect(container.querySelector('.memori-chat--bubble')).toBeInTheDocument();
});

it('shows the why-this-answer icon without inventing a source count', () => {
  render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      apiUrl="https://backend.memori.ai"
      message={{
        fromUser: false,
        text: 'We use the DJI Mic Mini.',
        questionAnswered: 'Which microphones do we use?',
      }}
    />
  );

  const whyThisAnswerButton = screen.getByRole('button', {
    name: 'whyThisAnswer',
  });
  expect(whyThisAnswerButton).toBeInTheDocument();
  expect(whyThisAnswerButton).toHaveClass('memori-button--icon-only');
  expect(
    whyThisAnswerButton.querySelector('.memori-button__content')
  ).not.toBeInTheDocument();
  expect(
    screen.queryByText('whyThisAnswerSourcesCount')
  ).not.toBeInTheDocument();
  expect(screen.queryByText('whyThisAnswerNoSources')).not.toBeInTheDocument();
});

it('shows the source count on the why-this-answer button when the backend exposes it', () => {
  render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      apiUrl="https://backend.memori.ai"
      message={
        {
          fromUser: false,
          text: 'We use the DJI Mic Mini.',
          questionAnswered: 'Which microphones do we use?',
          sourcesCount: 3,
        } as never
      }
    />
  );

  expect(screen.getByText('whyThisAnswerSourcesCount')).toBeInTheDocument();
});

it('does not mount empty artifact or code media slots on assistant messages', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Hello from the agent.',
        initial: false,
      }}
    />
  );

  expect(
    container.querySelector('.memori-chat--artifact-block')
  ).not.toBeInTheDocument();
  expect(
    container.querySelector('.memori-media-widget')
  ).not.toBeInTheDocument();
});

it('mounts the code media widget only when the assistant message has code media', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      codeMimeTypes={['text/x-python']}
      message={{
        fromUser: false,
        text: 'Here is the snippet.',
        initial: false,
        media: [
          {
            mediumID: 'py-1',
            mimeType: 'text/x-python',
            title: 'hello.py',
            content: 'print("hello")',
          },
        ],
      }}
    />
  );

  expect(container.querySelector('.memori-media-widget')).toBeInTheDocument();
});

it('does not enter-animate unless animateEnter is set', () => {
  const { container, rerender } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      message={{
        fromUser: false,
        text: 'Hello',
        initial: false,
      }}
    />
  );

  expect(
    container.querySelector('.memori-motion-enter-up')
  ).not.toBeInTheDocument();

  rerender(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      animateEnter
      message={{
        fromUser: false,
        text: 'Hello',
        initial: false,
      }}
    />
  );

  expect(container.querySelector('.memori-chat--bubble-container')).toHaveClass(
    'memori-motion-enter-up'
  );
});

it('renders ChatBubble with instruction proposals unchanged', () => {
  const { container } = render(
    <ChatBubble
      memori={memori}
      tenant={tenant}
      sessionID={sessionID}
      codeMimeTypes={[INSTRUCTION_PROPOSAL_MIME_TYPE]}
      onProposalConfirm={jest.fn()}
      message={{
        fromUser: false,
        initial: false,
        text: 'I propose to add this answer and to link Matomo. Confirm them below.',
        media: [
          instructionProposals.newContent,
          instructionProposals.connector,
        ],
      }}
    />
  );
  expect(container).toMatchSnapshot();
});

describe('math formatting', () => {
  const dollarMessage = {
    fromUser: false,
    initial: false,
    text: 'Exam: $445 for the exam alone, $395 for the course',
  };
  const typesetPromise = window.MathJax!.typesetPromise as jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    typesetPromise.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not typeset the message when math formatting is off', () => {
    render(
      <ChatBubble
        memori={memori}
        tenant={tenant}
        sessionID={sessionID}
        message={dollarMessage}
        useMathFormatting={false}
      />
    );
    jest.runAllTimers();

    expect(typesetPromise).not.toHaveBeenCalled();
  });

  it('typesets only its own content when math formatting is on', () => {
    const { container } = render(
      <ChatBubble
        memori={memori}
        tenant={tenant}
        sessionID={sessionID}
        message={{ ...dollarMessage, text: '$$x^2$$' }}
        useMathFormatting
      />
    );
    jest.runAllTimers();

    expect(typesetPromise).toHaveBeenCalledTimes(1);
    const [elements] = typesetPromise.mock.calls[0];
    expect(elements).toHaveLength(1);
    expect(elements[0]).toBeInstanceOf(HTMLElement);
    expect(container.contains(elements[0])).toBe(true);
  });

  it('typesets user messages when math formatting is on', () => {
    const { container } = render(
      <ChatBubble
        memori={memori}
        tenant={tenant}
        sessionID={sessionID}
        message={{ ...dollarMessage, fromUser: true, text: '$$x^2$$' }}
        useMathFormatting
      />
    );
    jest.runAllTimers();

    expect(typesetPromise).toHaveBeenCalledTimes(1);
    const [elements] = typesetPromise.mock.calls[0];
    expect(elements.length).toBeGreaterThan(0);
    elements.forEach((element: Element) =>
      expect(container.contains(element)).toBe(true)
    );
  });
});
