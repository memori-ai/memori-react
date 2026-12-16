# AGENTS.md: memori-react

Monorepo of the chat widget, managed with Yarn workspaces. Supervisor: Andrea Patini (`andrepat0`). The shared frontend rules (accessibility, tokens, browser pass, workflow, PR template) are in `stacks/frontend.md` and `stacks/react.md` of the AIsuru workspace: read them first.

| Package | Path | What it is |
| --- | --- | --- |
| `@memori.ai/memori-react` | `packages/memori-react` | the `<Memori />` React component: layouts, chat, avatar, artifacts, NATS subscription, TTS and STT clients |
| `@memori.ai/memori-webcomponent` | `packages/memori-webcomponent` | the `<memori-client>` web component wrapping it, for pages without React |

Both packages are released together, with one version and one `v<version>` tag.

## Commands

Node 24 and Corepack (`corepack enable`). Run from the root.

| Task | Command |
| --- | --- |
| Install | `yarn install --immutable` |
| Lint | `yarn lint` (Biome in every package, Stylelint on the widget CSS) |
| Typecheck | `yarn typecheck` |
| Build | `yarn build` |
| Test | `yarn test:ci` |
| Storybook | `yarn storybook` (port 6006) |
| Web component example | `yarn dev:webcomponent` |
| Format | `yarn format` |

The gate is `yarn lint && yarn build && yarn typecheck && yarn test:ci`: the same as the pre-commit hook and CI. Commits follow Conventional Commits (commitlint).

## The widget runs on other people's sites

- CSS stays scoped to the widget. Styles live in `@layer memori.*` (`src/styles.css` sets the order); `src/styles/host-isolation.css` keeps host page rules out and must stay right after the `@memori.ai/ui` import.
- Keep the bundle light: every new dependency needs a reason and Andrea's approval.
- New chat messages are announced with `aria-live`.
- Brand colours come from tokens; `src/styles.brandTokens.test.js` guards them.

## i18n

Every key exists in all five files of `packages/memori-react/src/locales/`: `it`, `en`, `es`, `fr`, `de`.

## The web component

`packages/memori-webcomponent/src/index.tsx` turns the element's attributes into props by reading `Memori.propTypes`: a new prop reaches `<memori-client>` only when it is declared there. Attributes are strings, and `"true"` / `"false"` become booleans; anything structured (`context`, `integration`, `additionalInfo`) is parsed in that file by hand. A new prop that is not a string or a boolean needs its parsing added there.

## Pull requests

- Base branch: `main`. Protected, as is `gh-pages`, which only CI writes.
- Open the draft PR with `gh pr create --draft`.
- A Storybook preview of the PR is published by CI and its link appears in the PR comments: use it as the preview URL in the PR and in "How to verify".
- `dashboard` uses this package through npm: a fix here reaches the dashboard only after a release and a version bump there, both done by people.

## Release

`yarn release` (people only) bumps both packages, tags and publishes to npm. Storybook on `main` is deployed by CI.

## Decisions

### Settled

- **One monorepo, one version.** The widget and the web component live together and are released with a single version and tag, so the web component always wraps the matching widget.
- **The web component derives its attributes from `Memori.propTypes`**, so it needs no hand-kept attribute list.
- **The widget's CSS lives in `@layer memori.*`**, with an unlayered host-isolation rule, so host pages cannot restyle it by accident.

### Open

Nothing yet. Add a question here rather than choosing silently in code.
