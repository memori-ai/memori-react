import React from 'react';
import Chat from './Chat';
import {
  memori,
  tenant,
  history,
  historyWithMedia,
  sessionID,
  dialogState as dialogStateWithHints,
  instructionProposals,
  chatOnlyInstructionProposals,
} from '../../mocks/data';
import memoriApiClient from '@memori.ai/memori-api-client';
import { ArtifactProvider } from '../MemoriArtifactSystem/context/ArtifactContext';
import { fireEvent, render, screen } from '../../testUtils';
import { Message } from '@memori.ai/memori-api-client/dist/types';

const client = memoriApiClient();

const dialogState = {
  ...dialogStateWithHints,
  hints: [],
};

const DateTimeFormat = Intl.DateTimeFormat;
const FIXED_TEST_DATE = new Date('2024-01-15T10:30:00.000Z');

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(FIXED_TEST_DATE);
  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation(
    (locale, options) =>
      new DateTimeFormat(locale, {
        ...options,
        timeZone: 'Europe/Rome',
      })
  );
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('renders Chat unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={history}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        stopListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with memori typing unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        client={client}
        history={history}
        layout="DEFAULT"
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
        memoriTyping
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with hints unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogStateWithHints}
        client={client}
        history={history}
        layout="DEFAULT"
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with media unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        client={client}
        history={historyWithMedia}
        layout="DEFAULT"
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with dates unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        client={client}
        history={history}
        layout="DEFAULT"
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        showDates
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with context vars unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        client={client}
        history={history}
        layout="DEFAULT"
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
        showContextPerLine
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with message consumption unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={[
          ...(history as any),
          {
            text: 'AI message with usage',
            fromUser: false,
            timestamp: FIXED_TEST_DATE.toISOString(),
            llmUsage: {
              provider: 'openai',
              model: 'gpt-4.1-mini',
              totalInputTokens: 10,
              outputTokens: 20,
              durationMs: 1000,
              energyImpact: { energy: 0.001, energyUnit: 'kWh' },
            },
          } as any,
        ]}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
        showMessageConsumption
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('shows cache read, write and hit % in the LLM usage modal when present', () => {
  render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={[
          {
            text: 'AI message with cache usage',
            fromUser: false,
            timestamp: FIXED_TEST_DATE.toISOString(),
            llmUsage: {
              provider: 'anthropic',
              model: 'claude-3',
              totalInputTokens: 100,
              inputCacheReadTokens: 40,
              inputCacheWriteTokens: 10,
              outputTokens: 20,
            },
          } as Message & { llmUsage: Record<string, unknown> },
        ]}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
        showMessageConsumption
      />
    </ArtifactProvider>
  );

  fireEvent.click(screen.getByRole('button', { name: 'chatLogs.llm' }));

  expect(screen.getByText('chatLogs.cacheRead')).toBeTruthy();
  expect(screen.getByText('chatLogs.cacheWrite')).toBeTruthy();
  expect(screen.getByText('chatLogs.cacheHit')).toBeTruthy();
  expect(screen.getByText('40')).toBeTruthy();
  expect(screen.getByText('10')).toBeTruthy();
  expect(screen.getByText('40%')).toBeTruthy();
});

it('renders Chat with user unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        user={{ avatarURL: 'https://picsum.photos/200' }}
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={history}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        stopListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with custom user avatar unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        userAvatar="https://picsum.photos/200"
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={history}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        stopListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

it('renders Chat with custom user avatar as react element unchanged', () => {
  const { container } = render(
    <ArtifactProvider>
      <Chat
        userAvatar={<span>USER</span>}
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={history}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        stopListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
      />
    </ArtifactProvider>
  );
  expect(container).toMatchSnapshot();
});

const defaultChatProps = {
  memori,
  tenant,
  dialogState,
  layout: 'DEFAULT' as const,
  client,
  history,
  pushMessage: jest.fn(),
  sessionID,
  simulateUserPrompt: jest.fn(),
  setAttachmentsMenuOpen: jest.fn(),
  setSendOnEnter: jest.fn(),
  userMessage: '',
  onChangeUserMessage: jest.fn(),
  sendMessage: jest.fn(),
  isPlayingAudio: false,
  stopAudio: jest.fn(),
  showMicrophone: false,
  listening: false,
  startListening: jest.fn(),
  stopListening: jest.fn(),
  setEnableFocusChatInput: jest.fn(),
};

function renderChat(
  overrides: Partial<React.ComponentProps<typeof Chat>> = {}
) {
  const props = { ...defaultChatProps, ...overrides };
  const view = render(
    <ArtifactProvider>
      <Chat {...props} />
    </ArtifactProvider>
  );
  return {
    ...view,
    rerenderChat: (
      nextOverrides: Partial<React.ComponentProps<typeof Chat>> = {}
    ) =>
      view.rerender(
        <ArtifactProvider>
          <Chat {...props} {...nextOverrides} />
        </ArtifactProvider>
      ),
  };
}

function mockChatOverflow(
  element: HTMLElement,
  metrics: { scrollHeight: number; clientHeight: number; scrollTop?: number }
) {
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    get: () => metrics.scrollHeight,
  });
  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    get: () => metrics.clientHeight,
  });
  if (metrics.scrollTop != null) {
    element.scrollTop = metrics.scrollTop;
  }
}

it('hides the jump-to-latest button when the conversation is at the bottom', () => {
  const { container } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  mockChatOverflow(content, {
    scrollHeight: 1000,
    clientHeight: 400,
    scrollTop: 600,
  });
  fireEvent.scroll(content);

  expect(
    screen.queryByTestId('memori-chat-jump-to-latest')
  ).not.toBeInTheDocument();
});

it('shows the jump-to-latest button after scrolling away from the latest message', () => {
  const { container } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  mockChatOverflow(content, {
    scrollHeight: 1000,
    clientHeight: 400,
    scrollTop: 0,
  });
  fireEvent.scroll(content);

  expect(screen.getByTestId('memori-chat-jump-to-latest')).toBeInTheDocument();
});

it('scrolls to the latest message when the jump-to-latest button is pressed', () => {
  const { container } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  mockChatOverflow(content, {
    scrollHeight: 1000,
    clientHeight: 400,
    scrollTop: 0,
  });
  fireEvent.scroll(content);

  fireEvent.click(screen.getByTestId('memori-chat-jump-to-latest'));

  expect(content.scrollTop).toBe(1000);
});

function mockSpeechSynthesis() {
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { speak: jest.fn() },
  });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: function SpeechSynthesisUtterance() {
      return {};
    },
  });
}

it('scrolls to the latest message when the user sends, but not when a reply arrives', () => {
  mockSpeechSynthesis();

  const sendMessage = jest.fn();
  const { container, rerenderChat } = renderChat({
    sendMessage,
    userMessage: 'hello',
  });
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  mockChatOverflow(content, {
    scrollHeight: 1000,
    clientHeight: 400,
    scrollTop: 0,
  });

  fireEvent.click(screen.getByRole('button', { name: /send/i }));
  expect(sendMessage).toHaveBeenCalled();

  const userMessage: Message = {
    text: 'hello',
    fromUser: true,
    timestamp: FIXED_TEST_DATE.toISOString(),
  };
  rerenderChat({
    sendMessage,
    userMessage: '',
    history: [...history, userMessage],
  });
  expect(content.scrollTop).toBe(1000);

  content.scrollTop = 0;
  fireEvent.scroll(content);
  const agentMessage: Message = {
    text: 'A long incoming reply that should not yank the viewport.',
    fromUser: false,
    timestamp: FIXED_TEST_DATE.toISOString(),
  };
  rerenderChat({
    sendMessage,
    userMessage: '',
    history: [...history, userMessage, agentMessage],
  });
  expect(content.scrollTop).toBe(0);
});

it('follows an incoming reply when the conversation is at the bottom', () => {
  const { container, rerenderChat } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
  mockChatOverflow(content, metrics);
  fireEvent.scroll(content);

  jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
  metrics.scrollHeight = 1400;
  rerenderChat({
    history: [
      ...history,
      {
        text: 'A new reply',
        fromUser: false,
        timestamp: FIXED_TEST_DATE.toISOString(),
      },
    ],
  });

  expect(content.scrollTop).toBe(1400);
});

describe('incoming Agent reply taller than the chat', () => {
  const agentReply = (text: string): Message => ({
    text,
    fromUser: false,
    timestamp: FIXED_TEST_DATE.toISOString(),
  });

  afterEach(() => {
    // @ts-expect-error jsdom non ha ResizeObserver: si rimuove il mock
    delete window.ResizeObserver;
  });

  it('stops at the start of the reply', () => {
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
    metrics.scrollHeight = 2000;
    rerenderChat({ history: [...history, agentReply('A long reply')] });

    expect(content.scrollTop).toBe(1000);
  });

  const mockResizeObserver = () => {
    const resize = { notify: () => {} };
    Object.defineProperty(window, 'ResizeObserver', {
      configurable: true,
      value: class {
        constructor(callback: () => void) {
          resize.notify = callback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    });
    return resize;
  };

  it('stays at the start of a reply that ends just past the bottom', () => {
    const resize = mockResizeObserver();
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1580);
    metrics.scrollHeight = 2000;
    rerenderChat({ history: [...history, agentReply('A long reply')] });
    fireEvent.scroll(content);

    metrics.scrollHeight = 2010;
    resize.notify();

    expect(content.scrollTop).toBe(1580);
  });

  it('follows the bottom when the user scrolled back down to a reply that arrived away from it', () => {
    const resize = mockResizeObserver();
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);
    content.scrollTop = 0;
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
    metrics.scrollHeight = 2000;
    rerenderChat({ history: [...history, agentReply('A long reply')] });
    content.scrollTop = 1600;
    fireEvent.scroll(content);

    metrics.scrollHeight = 2100;
    resize.notify();

    expect(content.scrollTop).toBe(2100);
  });

  it('keeps the reading position when content keeps loading', () => {
    const resize = mockResizeObserver();
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
    metrics.scrollHeight = 2000;
    const longReplyHistory = [...history, agentReply('A long reply')];
    rerenderChat({ history: longReplyHistory });
    fireEvent.scroll(content);
    content.scrollTop = 1200;
    fireEvent.scroll(content);

    metrics.scrollHeight = 2500;
    resize.notify();

    expect(content.scrollTop).toBe(1200);
  });

  it('stops at the start of the first of several messages', () => {
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest
      .spyOn(HTMLElement.prototype, 'offsetTop', 'get')
      .mockImplementation(function (this: HTMLElement) {
        if (this.textContent?.includes('First message')) return 1000;
        if (this.textContent?.includes('Second message')) return 1300;
        return 0;
      });
    const firstMessage = agentReply('First message');
    metrics.scrollHeight = 1300;
    rerenderChat({ history: [...history, firstMessage] });
    expect(content.scrollTop).toBe(1300);
    fireEvent.scroll(content);

    metrics.scrollHeight = 2000;
    rerenderChat({
      history: [...history, firstMessage, agentReply('Second message')],
    });

    expect(content.scrollTop).toBe(1000);
  });

  it('scrolls to the bottom again for a user message sent outside the chat input, such as by voice', () => {
    const { container, rerenderChat } = renderChat();
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
    metrics.scrollHeight = 2000;
    const longReplyHistory = [...history, agentReply('A long reply')];
    rerenderChat({ history: longReplyHistory });
    fireEvent.scroll(content);

    metrics.scrollHeight = 2100;
    rerenderChat({
      history: [
        ...longReplyHistory,
        {
          text: 'A spoken question',
          fromUser: true,
          timestamp: FIXED_TEST_DATE.toISOString(),
        },
      ],
    });

    expect(content.scrollTop).toBe(2100);
  });

  it('scrolls to the bottom again when the user sends a new message', () => {
    mockSpeechSynthesis();
    const { container, rerenderChat } = renderChat({ userMessage: 'hello' });
    const content = container.querySelector(
      '.memori-chat--content'
    ) as HTMLElement;
    const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
    mockChatOverflow(content, metrics);
    fireEvent.scroll(content);

    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(1000);
    metrics.scrollHeight = 2000;
    rerenderChat({
      userMessage: 'hello',
      history: [...history, agentReply('A long reply')],
    });
    fireEvent.scroll(content);

    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(content.scrollTop).toBe(2000);
  });
});

it('follows the typing indicator when the conversation is at the bottom', () => {
  const { container, rerenderChat } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
  mockChatOverflow(content, metrics);
  fireEvent.scroll(content);

  metrics.scrollHeight = 1200;
  rerenderChat({ memoriTyping: true });

  expect(content.scrollTop).toBe(1200);
});

it('stops following after a small upward scroll within the bottom threshold', () => {
  const { container, rerenderChat } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
  mockChatOverflow(content, metrics);
  fireEvent.scroll(content);

  content.scrollTop = 570;
  fireEvent.scroll(content);

  metrics.scrollHeight = 1200;
  rerenderChat({ memoriTyping: true });

  expect(content.scrollTop).toBe(570);
});

it('does not follow the typing indicator after the user scrolled up', () => {
  const { container, rerenderChat } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  const metrics = { scrollHeight: 1000, clientHeight: 400, scrollTop: 600 };
  mockChatOverflow(content, metrics);
  fireEvent.scroll(content);

  content.scrollTop = 0;
  fireEvent.scroll(content);

  metrics.scrollHeight = 1200;
  rerenderChat({ memoriTyping: true });

  expect(content.scrollTop).toBe(0);
});

it('shows the typing indicator in the jump-to-latest button while waiting for a reply', () => {
  const { container, rerenderChat } = renderChat();
  const content = container.querySelector(
    '.memori-chat--content'
  ) as HTMLElement;
  mockChatOverflow(content, {
    scrollHeight: 1000,
    clientHeight: 400,
    scrollTop: 600,
  });
  fireEvent.scroll(content);
  content.scrollTop = 0;
  fireEvent.scroll(content);

  rerenderChat({ memoriTyping: true });
  const button = screen.getByTestId('memori-chat-jump-to-latest');
  expect(
    screen.getByTestId('memori-chat-jump-to-latest-typing')
  ).toBeInTheDocument();
  expect(button.querySelector('.lucide-chevron-down')).toBeNull();

  rerenderChat({
    memoriTyping: false,
    history: [
      ...history,
      {
        text: 'The reply',
        fromUser: false,
        timestamp: FIXED_TEST_DATE.toISOString(),
      },
    ],
  });
  expect(
    screen.queryByTestId('memori-chat-jump-to-latest-typing')
  ).not.toBeInTheDocument();
  expect(
    screen
      .getByTestId('memori-chat-jump-to-latest')
      .querySelector('.lucide-chevron-down')
  ).not.toBeNull();
});

it('does not play enter motion on history present at first render', () => {
  const { container } = renderChat();
  expect(container.querySelectorAll('.memori-motion-enter-up')).toHaveLength(0);
});

it('plays enter motion only on a newly appended message', () => {
  const { container, rerenderChat } = renderChat();
  const userMessage: Message = {
    text: 'hello from the composer',
    fromUser: true,
    timestamp: FIXED_TEST_DATE.toISOString(),
  };
  rerenderChat({
    history: [...history, userMessage],
  });

  const entering = container.querySelectorAll('.memori-motion-enter-up');
  expect(entering).toHaveLength(1);
  expect(entering[0]).toHaveTextContent('hello from the composer');

  rerenderChat({
    history: [...history, userMessage],
    userMessage: 'keep composer state',
  });
  expect(container.querySelectorAll('.memori-motion-enter-up')).toHaveLength(1);
});

it('does not play enter motion when history is replaced in bulk', () => {
  const { container, rerenderChat } = renderChat({ history: [] });
  rerenderChat({ history });
  expect(container.querySelectorAll('.memori-motion-enter-up')).toHaveLength(0);
});

it('hides message timestamps when showDates is false', () => {
  const { container } = renderChat({
    history: [
      {
        text: 'Assistant message',
        fromUser: false,
        timestamp: '2021-03-01T12:00:00.000Z',
      },
      {
        text: 'User message',
        fromUser: true,
        timestamp: '2021-03-01T12:01:05.000Z',
      },
    ],
  });

  expect(
    container.querySelectorAll(
      '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
    )
  ).toHaveLength(0);
});

it('renders time without seconds inside memori-chat--bubble-addon for both assistant and user messages when showDates is true', () => {
  const { container } = renderChat({
    showDates: true,
    history: [
      {
        text: 'Assistant message',
        fromUser: false,
        timestamp: '2021-03-01T12:00:00.000Z',
      },
      {
        text: 'User message',
        fromUser: true,
        timestamp: '2021-03-01T12:01:05.000Z',
      },
    ],
  });

  const timestamps = container.querySelectorAll(
    '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
  );
  expect(timestamps).toHaveLength(2);
  expect(timestamps[0]?.textContent).toMatch(/\d{2}:\d{2}/);
  expect(timestamps[0]?.textContent).not.toMatch(/\d{2}:\d{2}:\d{2}/);
  expect(timestamps[0]?.textContent).not.toMatch(/\d{2}\/\d{2}\/\d{4}/);
  expect(timestamps[1]?.textContent).toMatch(/\d{2}:\d{2}/);
  expect(timestamps[1]?.textContent).not.toMatch(/\d{2}:\d{2}:\d{2}/);
  expect(
    container.querySelectorAll('small.memori-chat--timestamp')
  ).toHaveLength(0);
});

describe('hints with instruction proposals', () => {
  const proposalMessage = (media: Message['media']): Message[] => [
    ...history,
    { text: 'Ecco la proposta', fromUser: false, media },
  ];

  it('hides the hints when a single proposal is confirmed by its card', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([instructionProposals.newContent]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.queryByText('Va bene')).not.toBeInTheDocument();
  });

  it('keeps the hints to act on all of several proposals', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([
        instructionProposals.newContent,
        instructionProposals.promptChange,
      ]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
  });

  it('keeps the hints when the cards cannot confirm', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([instructionProposals.newContent]),
      onProposalConfirm: jest.fn(),
      isHistoryView: true,
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
  });

  it('keeps the hints to confirm a proposal without a card', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([chatOnlyInstructionProposals.welcomeMessage]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
    expect(
      document.querySelector('.memori-instruction-proposal')
    ).not.toBeInTheDocument();
  });
});

describe('hints with instruction proposals', () => {
  const proposalMessage = (media: Message['media']): Message[] => [
    ...history,
    { text: 'Ecco la proposta', fromUser: false, media },
  ];

  it('hides the hints when a single proposal is confirmed by its card', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([instructionProposals.newContent]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.queryByText('Va bene')).not.toBeInTheDocument();
  });

  it('keeps the hints to act on all of several proposals', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([
        instructionProposals.newContent,
        instructionProposals.promptChange,
      ]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
  });

  it('keeps the hints when the cards cannot confirm', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([instructionProposals.newContent]),
      onProposalConfirm: jest.fn(),
      isHistoryView: true,
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
  });

  it('keeps the hints to confirm a proposal without a card', () => {
    renderChat({
      dialogState: dialogStateWithHints,
      history: proposalMessage([chatOnlyInstructionProposals.welcomeMessage]),
      onProposalConfirm: jest.fn(),
    });

    expect(screen.getByText('Va bene')).toBeInTheDocument();
    expect(
      document.querySelector('.memori-instruction-proposal')
    ).not.toBeInTheDocument();
  });
});

it('shows timestamps in the chat history panel even when showDates is false', () => {
  const { container } = renderChat({
    showDates: false,
    isChatlogPanel: true,
    history: [
      {
        text: 'Assistant message',
        fromUser: false,
        timestamp: '2021-03-01T12:00:00.000Z',
      },
      {
        text: 'User message',
        fromUser: true,
        timestamp: '2021-03-01T12:01:05.000Z',
      },
    ],
  });

  expect(
    container.querySelectorAll(
      '.memori-chat--bubble-addon .memori-chat--bubble-timestamp'
    )
  ).toHaveLength(2);
});

it('hides the zero cache row in the LLM usage modal', () => {
  render(
    <ArtifactProvider>
      <Chat
        memori={memori}
        tenant={tenant}
        dialogState={dialogState}
        layout="DEFAULT"
        client={client}
        history={[
          {
            text: 'AI message with cache read only',
            fromUser: false,
            timestamp: FIXED_TEST_DATE.toISOString(),
            llmUsage: {
              provider: 'anthropic',
              model: 'claude-3',
              totalInputTokens: 100,
              inputCacheReadTokens: 40,
              inputCacheWriteTokens: 0,
              outputTokens: 20,
            },
          } as Message & { llmUsage: Record<string, unknown> },
        ]}
        pushMessage={jest.fn()}
        sessionID={sessionID}
        simulateUserPrompt={jest.fn()}
        setAttachmentsMenuOpen={jest.fn()}
        setSendOnEnter={jest.fn()}
        userMessage=""
        onChangeUserMessage={jest.fn()}
        sendMessage={jest.fn()}
        stopListening={jest.fn()}
        isPlayingAudio={false}
        stopAudio={jest.fn()}
        showMicrophone={false}
        listening={false}
        startListening={jest.fn()}
        setEnableFocusChatInput={jest.fn()}
        showMessageConsumption
      />
    </ArtifactProvider>
  );

  fireEvent.click(screen.getByRole('button', { name: 'chatLogs.llm' }));

  expect(screen.getByText('chatLogs.cacheRead')).toBeTruthy();
  expect(screen.queryByText('chatLogs.cacheWrite')).toBeNull();
  expect(screen.getByText('40%')).toBeTruthy();
});

describe('instruction proposals no longer pending', () => {
  const pendingState = { ...dialogStateWithHints, state: 'G6' };
  const settledState = { ...dialogState, state: 'G6' };
  const reply = (media: Message['media'], text = 'Ecco la proposta') => ({
    text,
    fromUser: false,
    media,
  });

  it('keeps pending the proposals of older messages along with the new ones', () => {
    renderChat({
      dialogState: pendingState,
      history: [
        ...history,
        reply([instructionProposals.newContent]),
        { text: 'Anche il prompt', fromUser: true },
        reply([instructionProposals.promptChange], 'Ecco la nuova proposta'),
      ],
      onProposalConfirm: jest.fn(),
    });

    expect(
      screen.queryByText('instructionProposal.notPending')
    ).not.toBeInTheDocument();
    expect(screen.getAllByText('instructionProposal.apply')).toHaveLength(2);
    // Apply and Ignore act on both: the hints stay
    expect(screen.getByText('Va bene')).toBeInTheDocument();
  });

  it('keeps settled the proposals confirmed with the hints when new ones arrive', () => {
    const settledHistory = [
      ...history,
      reply([instructionProposals.newContent]),
      { text: 'Applica', fromUser: true },
      reply([], 'Fatto'),
    ];
    const { rerenderChat } = renderChat({
      dialogState: pendingState,
      history: [...history, reply([instructionProposals.newContent])],
      onProposalConfirm: jest.fn(),
    });

    rerenderChat({ dialogState: settledState, history: settledHistory });
    // New proposals bring the hints back, and a new key mounts the older card again
    rerenderChat({
      dialogState: pendingState,
      history: [
        ...settledHistory.map((m, i) =>
          i === history.length ? { ...m, timestamp: 'later' } : m
        ),
        { text: 'Anche il prompt', fromUser: true },
        reply([instructionProposals.promptChange], 'Ecco la nuova proposta'),
      ],
    });

    expect(
      screen.getByText('instructionProposal.notPending')
    ).toBeInTheDocument();
    expect(screen.getAllByText('instructionProposal.apply')).toHaveLength(1);
    expect(screen.queryByText('Va bene')).not.toBeInTheDocument();
  });

  it('expires the proposals the engine replied after without hints', () => {
    renderChat({
      dialogState: settledState,
      history: [
        ...history,
        reply([instructionProposals.newContent]),
        { text: 'Lascia stare', fromUser: true },
        reply([], 'Va bene'),
      ],
      onProposalConfirm: jest.fn(),
    });

    expect(
      screen.getByText('instructionProposal.notPending')
    ).toBeInTheDocument();
  });

  it('waits for the hints of the reply that brings the proposals', () => {
    renderChat({
      dialogState: settledState,
      history: [...history, reply([instructionProposals.newContent])],
      onProposalConfirm: jest.fn(),
    });

    expect(screen.getByText('instructionProposal.apply')).toBeInTheDocument();
  });

  it('keeps the outcome of a card when it mounts again', async () => {
    jest.useRealTimers();
    const onProposalConfirm = jest.fn().mockResolvedValue(true);
    const props = {
      dialogState: pendingState,
      history: [
        ...history,
        reply([
          instructionProposals.newContent,
          instructionProposals.promptChange,
        ]),
      ],
      onProposalConfirm,
    };
    const { rerenderChat } = renderChat(props);

    fireEvent.click(screen.getAllByText('instructionProposal.apply')[0]);
    expect(
      await screen.findByText('instructionProposal.applied')
    ).toBeInTheDocument();

    // A new key for the bubble mounts its cards again
    rerenderChat({
      history: props.history.map((m, i) =>
        i === props.history.length - 1 ? { ...m, timestamp: 'later' } : m
      ),
    });
    expect(screen.getByText('instructionProposal.applied')).toBeInTheDocument();
    expect(screen.getAllByText('instructionProposal.apply')).toHaveLength(1);
  });
});
