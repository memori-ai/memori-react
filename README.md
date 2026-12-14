# Memori Monorepo

Monorepo for the Memori front-end libraries, managed with Yarn workspaces.

| Package                          | Path                                                         | npm                                                                 |
| -------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------- |
| `@memori.ai/memori-react`        | [packages/memori-react](packages/memori-react)               | [npm](https://www.npmjs.com/package/@memori.ai/memori-react)        |
| `@memori.ai/memori-webcomponent` | [packages/memori-webcomponent](packages/memori-webcomponent) | [npm](https://www.npmjs.com/package/@memori.ai/memori-webcomponent) |

Both packages are released together with a single version and a single `v<version>` tag.

## Table of contents

- [Packages](#packages)
  - [@memori.ai/memori-react](#memoriaimemori-react)
  - [@memori.ai/memori-webcomponent](#memoriaimemori-webcomponent)
- [Development](#development)
- [Release](#release)
- [License](#license)

## Packages

### `@memori.ai/memori-react`

React component library (`<Memori />`) to integrate a [Memori](https://memori.ai) Agent into a React application (`React >= 17`). Supports multiple layouts (`FULLPAGE`, `CHAT`, `WEBSITE_ASSISTANT`, `HIDDEN_CHAT`, `TOTEM`, `ZOOMED_FULL_BODY`), light/dark theming via CSS tokens, chat history, artifacts, PII detection, and a JavaScript/DOM event API.

**Main props:**

| Prop                                                                                                     | Required | Description                                                                                                     |
| -------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `memoriName` + `ownerUserName` _(or `memoriID` + `ownerUserID`)_                                         | ✔️       | Identifies the Agent and its owner                                                                              |
| `tenantID`                                                                                               | ✔️       | Tenant identifier (e.g. `"www.aisuru.com"`)                                                                     |
| `apiURL` / `engineURL` / `baseURL`                                                                       |          | Backend, Engine, and base URLs (defaults to Memori production endpoints)                                        |
| `integrationID` / `integration`                                                                          |          | Selects or passes the integration config (layout, theme, brand colors, PII rules)                               |
| `layout`                                                                                                 |          | Widget layout (`"FULLPAGE"`, `"CHAT"`, `"WEBSITE_ASSISTANT"`, `"TOTEM"`, `"HIDDEN_CHAT"`, `"ZOOMED_FULL_BODY"`) |
| `height`                                                                                                 |          | Widget height (default `"100%"`, e.g. `"100vh"` for full-page)                                                  |
| `uiLang` / `spokenLang` / `multilingual`                                                                 |          | UI language (`en`, `it`, `es`, `fr`, `de`), default spoken language, and multilingual switcher                  |
| `autoStart` / `enableAudio`                                                                              |          | Auto-start conversation on mount and enable/disable TTS audio output                                            |
| `context` / `initialQuestion`                                                                            |          | Initial context variables object (`{ KEY: 'value' }`) and first message sent to the Agent                       |
| `show*` (`showShare`, `showChatHistory`, `showUpload`, `showSettings`, `showLogin`, `show3dAvatar`, ...) |          | Toggle individual UI controls and features                                                                      |
| `onStateChange`                                                                                          |          | Callback invoked on every conversation state change                                                             |

See [packages/memori-react/README.md](packages/memori-react/README.md) for the full prop list, layouts, styling tokens, and JavaScript API.

### `@memori.ai/memori-webcomponent`

Framework-agnostic Web Component (`<memori-client>`) wrapping `@memori.ai/memori-react` so you can embed a Memori Agent in any HTML page or web app via npm or CDN without React.

Attributes mirror the `@memori.ai/memori-react` props. See [packages/memori-webcomponent/README.md](packages/memori-webcomponent/README.md) for CDN embed instructions, styling, and usage details.

## Development

Requires Node 24 and Corepack.

```bash
corepack enable && yarn install --immutable

yarn lint        # biome in every workspace, + stylelint for memori-react CSS
yarn typecheck   # tsc --noEmit in every workspace
yarn build       # build every workspace
yarn test:ci     # run memori-react tests once
yarn storybook   # run memori-react Storybook on http://localhost:6006
yarn dev:webcomponent  # run the webcomponent example app
```

## Release

From the repo root, `yarn release` checks the npm login, then runs release-it: it bumps the version, updates `packages/memori-react/CHANGELOG.md`, builds, commits, tags, pushes and creates the GitHub release. After that it publishes both packages to npm (packed with `yarn pack`, uploaded with `npm publish`, which asks for 2FA in the terminal or browser). See [scripts/release.js](scripts/release.js) and [.release-it.js](.release-it.js).

- `yarn release --dry-run` previews the release without publishing.
- `yarn release --publish-only` resumes an interrupted npm publish after the release tag was pushed; versions already on npm are skipped.

## License

Apache-2.0, see [LICENSE](LICENSE).
