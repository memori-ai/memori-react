import React from 'react';
import { render } from '../../testUtils';
import MemoriWidget from './MemoriWidget';
import { VisemeProvider } from '../../context/visemeContext';
import { ArtifactProvider } from '../MemoriArtifactSystem/context/ArtifactContext';
import { integration, memori, tenant } from '../../mocks/data';

jest.mock('../../helpers/nats/useNats', () => ({
  useNats: () => ({ connected: true, configError: null }),
}));

const mathJaxScript = () => document.getElementById('mathjax-script');

const renderWidget = (
  layoutMathFormatting: boolean,
  useMathFormatting?: boolean
) =>
  render(
    <VisemeProvider>
      <ArtifactProvider>
        <MemoriWidget
          memori={{ ...memori, ageRestriction: 0 }}
          tenant={tenant}
          tenantID="www.aisuru.com"
          layout="FULLPAGE"
          enableAudio={false}
          integration={{
            ...integration,
            customData: JSON.stringify({
              useMathFormatting: layoutMathFormatting,
            }),
          }}
          useMathFormatting={useMathFormatting}
        />
      </ArtifactProvider>
    </VisemeProvider>
  );

describe('MemoriWidget math formatting', () => {
  const jestMathJax = window.MathJax;

  beforeEach(() => {
    window.localStorage.clear();
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ resultCode: 0, resultMessage: 'Ok' }),
      text: async () => '{}',
    }) as any;
  });

  afterEach(() => {
    mathJaxScript()?.remove();
    window.MathJax = jestMathJax;
  });

  it('loads MathJax when the layout enables math formatting', () => {
    renderWidget(true);

    expect(mathJaxScript()).not.toBeNull();
  });

  it('does not load MathJax when the layout disables math formatting', () => {
    renderWidget(false);

    expect(mathJaxScript()).toBeNull();
  });

  it('lets the host prop override the layout', () => {
    renderWidget(true, false);

    expect(mathJaxScript()).toBeNull();
  });
});
