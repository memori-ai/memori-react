import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import cx from 'classnames';
import {
  ExpertReference,
  Memori,
  Tenant,
} from '@memori.ai/memori-api-client/dist/types';
import { getResourceUrl } from '../../helpers/media';

const separator = ' ';
const defaultDelay = 15;
const timeoutMs = 20 * 1000;
const newWordInterval = 50;
export const maxVisibleProgressMessages = 3;
const defaultSentences = {
  en: [
    { delayAfter: defaultDelay, text: 'Processing in progress...' },
    { delayAfter: defaultDelay, text: "I'm thinking..." },
    { delayAfter: defaultDelay, text: 'Analysing the request...' },
    { delayAfter: defaultDelay, text: 'Preparing the reply...' },
    { delayAfter: defaultDelay, text: 'Gathering information...' },
    { delayAfter: defaultDelay, text: 'Formulating ideas...' },
    { delayAfter: defaultDelay, text: 'One moment please...' },
    { delayAfter: defaultDelay, text: 'Almost ready...' },
    { delayAfter: defaultDelay, text: 'Connecting concepts...' },
    { delayAfter: defaultDelay, text: 'Organising ideas...' },
    { delayAfter: defaultDelay, text: 'Evaluating options...' },
    { delayAfter: defaultDelay, text: 'Looking for the best solution...' },
    { delayAfter: defaultDelay, text: 'Working for you...' },
    { delayAfter: defaultDelay, text: 'Please wait...' },
    { delayAfter: defaultDelay, text: 'Processing data...' },
    { delayAfter: defaultDelay, text: 'Calculating response...' },
    { delayAfter: defaultDelay, text: 'Synthesising information...' },
    { delayAfter: defaultDelay, text: 'Generating content...' },
    { delayAfter: defaultDelay, text: 'Reflecting on question...' },
    { delayAfter: defaultDelay, text: 'Refining the answer' },
  ],
  it: [
    { delayAfter: defaultDelay, text: 'Elaborazione in corso...' },
    { delayAfter: defaultDelay, text: 'Sto pensando...' },
    { delayAfter: defaultDelay, text: 'Analizzando la richiesta...' },
    { delayAfter: defaultDelay, text: 'Preparando la risposta...' },
    { delayAfter: defaultDelay, text: 'Raccogliendo informazioni...' },
    { delayAfter: defaultDelay, text: 'Formulando idee...' },
    { delayAfter: defaultDelay, text: 'Un momento per favore...' },
    { delayAfter: defaultDelay, text: 'Quasi pronto...' },
    { delayAfter: defaultDelay, text: 'Connettendo i concetti...' },
    { delayAfter: defaultDelay, text: 'Organizzando le idee...' },
    { delayAfter: defaultDelay, text: 'Valutando le opzioni...' },
    { delayAfter: defaultDelay, text: 'Cercando la soluzione migliore...' },
    { delayAfter: defaultDelay, text: 'Sto lavorando per te...' },
    { delayAfter: defaultDelay, text: 'Attendere prego...' },
    { delayAfter: defaultDelay, text: 'Elaborazione dati in corso...' },
    { delayAfter: defaultDelay, text: 'Calcolando la risposta...' },
    { delayAfter: defaultDelay, text: 'Sintetizzando informazioni...' },
    { delayAfter: defaultDelay, text: 'Generando contenuti...' },
    { delayAfter: defaultDelay, text: 'Sto riflettendo sulla domanda...' },
    { delayAfter: defaultDelay, text: 'Perfezionando la risposta...' },
  ],
};

export interface Props {
  useDefaultSentences?: boolean;
  lang?: 'en' | 'it';
  sentence?: string;
  /**
   * What the agent is doing with its tools, in the order it happened
   */
  progressMessages?: string[];
  memori?: Memori;
  tenant?: Tenant;
  baseUrl?: string;
  apiUrl?: string;
  experts?: ExpertReference[];
  emitter?: string;
  sentences?: {
    [lang: string]: {
      /**
       * Sentence to show
       */
      text: string;
      /**
       * Seconds to wait after the sentence is completed
       */
      delayAfter: number;
    }[];
  };
}

const getSeparatorString = (seconds = defaultDelay) =>
  new Array(seconds * 20).fill(separator).join('');

const Typing = ({
  useDefaultSentences = false,
  lang = 'en',
  sentence,
  progressMessages,
  memori,
  tenant,
  baseUrl,
  apiUrl,
  experts,
  emitter,
  sentences,
}: Props) => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(
    sentences?.[lang]?.length
      ? `${
          sentences[lang][0].text.endsWith('...') ||
          !sentences[lang][0].text.length
            ? sentences[lang][0].text
            : `${sentences[lang][0].text}...`
        }${getSeparatorString(sentences[lang][0].delayAfter)}`
      : sentence
        ? `${
            sentence.endsWith('...') || !sentence.length
              ? sentence
              : `${sentence}...`
          }${getSeparatorString()}`
        : ''
  );
  const [shownText, setShownText] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);

  const visibleProgressMessages =
    progressMessages?.slice(-maxVisibleProgressMessages) ?? [];
  const visibleProgressKey = visibleProgressMessages.join('\n');
  // The generic loading sentences (only it/en, picked from the agent culture)
  // add nothing once the lines say what the agent is doing, and can be in
  // another language than the lines written by the engine
  const hideDefaultSentence =
    !!visibleProgressMessages.length && !sentence && !sentences?.[lang]?.length;
  const progressListRef = useRef<HTMLUListElement>(null);
  const progressItemTopsRef = useRef<Map<string, number>>(new Map());

  // Lines already shown slide up into the place of the one leaving the window
  useLayoutEffect(() => {
    const items = Array.from(
      progressListRef.current?.children ?? []
    ) as HTMLElement[];
    const previousTops = progressItemTopsRef.current;
    progressItemTopsRef.current = new Map(
      items.map(item => [item.dataset.message ?? '', item.offsetTop])
    );

    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;

    items.forEach(item => {
      const previousTop = previousTops.get(item.dataset.message ?? '');
      if (previousTop === undefined || previousTop === item.offsetTop) return;

      item.style.transition = 'none';
      item.style.transform = `translateY(${previousTop - item.offsetTop}px)`;
      item.getBoundingClientRect();
      item.style.transition =
        'transform var(--memori-motion-duration-normal) var(--memori-motion-ease-out)';
      item.style.transform = '';
    });
  }, [visibleProgressKey]);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(prev => prev + newWordInterval);

      const letter = text[shownText.length];
      if (letter !== undefined && text.length > 0) {
        setShownText(prev => prev + letter);
      } else if (
        sentences?.[lang]?.length &&
        index < sentences[lang].length - 1
      ) {
        const nextIndex = index + 1;
        const sentence = sentences[lang][nextIndex];
        setText(
          `${
            sentence.text.endsWith('...') || !sentence.text.length
              ? sentence.text
              : `${sentence.text}...`
          }${getSeparatorString(sentence.delayAfter)}`
        );
        setShownText('');
        setIndex(nextIndex);
      } else if (
        !sentences &&
        !sentence &&
        (useDefaultSentences || elapsedTime > timeoutMs)
      ) {
        const sentence =
          defaultSentences[lang][
            Math.floor(Math.random() * defaultSentences[lang].length)
          ];
        setText(`${sentence.text}${getSeparatorString(sentence.delayAfter)}`);
        setShownText('');
      }
    }, newWordInterval);

    return () => clearInterval(interval);
  });

  const renderAssistantAvatar = () => {
    if (!memori) return null;

    return (
      <picture
        className="memori-chat--bubble-avatar"
        title={
          !!emitter?.length && !!memori.enableBoardOfExperts
            ? emitter
            : memori.name
        }
      >
        <img
          className="memori-chat--bubble-avatar-img"
          alt={
            !!emitter?.length && !!memori.enableBoardOfExperts
              ? emitter
              : memori.name
          }
          src={
            !!emitter?.length &&
            !!memori.enableBoardOfExperts &&
            experts?.find(e => e.name === emitter)
              ? `${
                  new URL(apiUrl ?? '/').origin
                }/api/v1/memoriai/memori/avatar/${
                  experts.find(e => e.name === emitter)?.expertMemoriID
                }`
              : memori.avatarURL && memori.avatarURL.length > 0
                ? getResourceUrl({
                    type: 'avatar',
                    tenantID: tenant?.name,
                    resourceURI: memori.avatarURL,
                    baseURL: baseUrl,
                    apiURL: apiUrl,
                  })
                : getResourceUrl({
                    tenantID: tenant?.name,
                    type: 'avatar',
                    baseURL: baseUrl || 'https://www.aisuru.com',
                    apiURL: apiUrl,
                  })
          }
          onError={e => {
            e.currentTarget.src =
              memori.avatarURL && memori.avatarURL.length > 0
                ? getResourceUrl({
                    type: 'avatar',
                    tenantID: tenant?.name,
                    resourceURI: memori.avatarURL,
                    baseURL: baseUrl,
                  })
                : getResourceUrl({
                    tenantID: tenant?.name,
                    type: 'avatar',
                    baseURL: baseUrl,
                  });

            e.currentTarget.onerror = null;
          }}
        />
      </picture>
    );
  };

  return (
    <div className="memori-chat--bubble-container memori-chat--bubble-container--typing memori-chat-scroll-item">
      <div className="memori-chat--bubble-message-row">
        {renderAssistantAvatar()}
        <div
          className={cx('memori-chat--bubble', {
            'memori-chat--bubble--with-progress':
              !!visibleProgressMessages.length,
          })}
        >
          {/* Always mounted: screen readers only announce what is added to a
              live region that already exists, so the first line is read too */}
          <ul
            ref={progressListRef}
            className="memori-chat--bubble-typing-progress"
            role="status"
            aria-live="polite"
          >
            {visibleProgressMessages.map(message => (
              <li
                key={message}
                data-message={message}
                className="memori-chat--bubble-typing-progress-item"
              >
                <span className="memori-chat--bubble-typing-progress-text memori-motion-enter-up">
                  {message}
                </span>
              </li>
            ))}
          </ul>
          <div className="memori-chat--bubble-typing">
            <div id="wave" className="memori-motion-loop" aria-hidden="true">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
            {text.length > 0 && !hideDefaultSentence && (
              <p>{shownText.trimEnd()}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Typing;
