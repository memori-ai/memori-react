const { execSync } = require('child_process');

/**
 * Lockstep release for every public workspace: one version, one `v${version}`
 * tag. Run from the repo root with `yarn release`.
 *
 * release-it loads the first cosmiconfig hit only (package.json before
 * .release-it.js). Keep the full config here so we can pass functions.
 *
 * Why the SHA + generateOn hack:
 * conventional-changelog walks every semver tag in range. On this repo, v8.*
 * and v9.*-alpha tags are interleaved by date, so a tag name as `from` makes it
 * emit dozens of sections that all reuse the new release's compare URL.
 * Passing the previous tag's commit SHA forces a single `sha..HEAD` range;
 * generateOn: false keeps that range as one changelog section.
 *
 * The npm plugin is disabled: publishing a workspace directly with `npm publish`
 * would ship `workspace:*` ranges verbatim. scripts/publish-workspaces.js packs
 * each public workspace with `yarn pack` (which rewrites them) and publishes the
 * tarball with npm, because `yarn npm publish` cannot prompt for 2FA inside a
 * release-it hook nor complete npm's browser/security-key login.
 */

function previousReleaseSha() {
  try {
    const tag = execSync('git describe --tags --abbrev=0', {
      encoding: 'utf8',
    }).trim();
    return execSync(`git rev-list -n1 ${tag}`, { encoding: 'utf8' }).trim();
  } catch {
    return undefined;
  }
}

module.exports = {
  hooks: {
    'after:bump': [
      'node scripts/sync-versions.js ${version}',
      'yarn workspace @memori.ai/memori-react update-version',
      'yarn build',
    ],
    'before:git:release': 'node scripts/publish-workspaces.js',
  },
  npm: false,
  git: {
    tagName: 'v${version}',
    commitMessage: 'chore: release v${version}',
    addUntrackedFiles: true,
  },
  github: {
    release: true,
    releaseName: '${version}',
  },
  plugins: {
    '@release-it/conventional-changelog': {
      infile: 'packages/memori-react/CHANGELOG.md',
      header: '# Changelog',
      outputUnreleased: true,
      gitRawCommitsOpts: {
        from: previousReleaseSha(),
      },
      writerOpts: {
        generateOn: () => false,
        doFlush: true,
      },
      preset: {
        name: 'conventionalcommits',
        types: [
          { type: 'feat', section: 'Features' },
          { type: 'fix', section: 'Bug Fixes' },
          { type: 'refactor', section: 'Changes' },
          { type: 'chore', section: 'Maintenance' },
        ],
      },
    },
  },
};
