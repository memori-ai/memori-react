const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Uso:
//   yarn release                  login npm, release-it, publish su npm
//   yarn release --dry-run        solo release-it in dry-run, niente publish
//   yarn release --publish-only   riprende un publish interrotto dopo il tag
//
// Il publish gira qui e non in un hook di release-it: lo spinner di release-it
// cattura lo stdin, quindi npm non riuscirebbe a chiedere login o 2FA.

const registry = 'https://registry.npmjs.org/';
const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run') || args.includes('-d');
const publishOnly = args.includes('--publish-only');

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function interactive(command, args) {
  execFileSync(command, args, { cwd: root, stdio: 'inherit' });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function publicWorkspaces() {
  const workspaces = fs
    .readdirSync(path.join(root, 'packages'))
    .map(dir => path.join(root, 'packages', dir))
    .filter(dir => fs.existsSync(path.join(dir, 'package.json')))
    .map(dir => ({ dir, pkg: readJson(path.join(dir, 'package.json')) }))
    .filter(({ pkg }) => !pkg.private);

  const names = new Set(workspaces.map(({ pkg }) => pkg.name));
  const ordered = [];
  const visit = workspace => {
    if (ordered.includes(workspace)) return;
    const deps = Object.keys(workspace.pkg.dependencies || {});
    for (const dep of deps.filter(name => names.has(name))) {
      visit(workspaces.find(({ pkg }) => pkg.name === dep));
    }
    ordered.push(workspace);
  };
  workspaces.forEach(visit);
  return ordered;
}

function isPublished(name, version) {
  try {
    return (
      run('npm', ['view', `${name}@${version}`, 'version', '--registry', registry]).trim() ===
      version
    );
  } catch {
    return false;
  }
}

function ensureNpmLogin() {
  try {
    const user = run('npm', ['whoami', '--registry', registry]).trim();
    console.log(`npm: autenticato come ${user}.`);
  } catch {
    console.log('npm: login richiesto, completa il login nel browser.');
    interactive('npm', ['login', '--registry', registry]);
  }
}

function releaseTagAtHead() {
  const { version } = readJson(path.join(root, 'package.json'));
  const tags = run('git', ['tag', '--points-at', 'HEAD']).split('\n');
  return tags.includes(`v${version}`) ? version : null;
}

function publish() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'memori-publish-'));
  try {
    for (const { dir, pkg } of publicWorkspaces()) {
      const label = `${pkg.name}@${pkg.version}`;
      if (isPublished(pkg.name, pkg.version)) {
        console.log(`${label} è già su npm, salto.`);
        continue;
      }

      // `yarn pack` riscrive i range `workspace:*`; npm li pubblicherebbe così come sono.
      const tarball = path.join(tmp, `${pkg.name.replace(/[@/]/g, '-')}.tgz`);
      try {
        run('yarn', ['pack', '--out', tarball], { cwd: dir });
      } catch (error) {
        console.error(error.stdout || '', error.stderr || '');
        throw new Error(`yarn pack fallito per ${label}`);
      }

      console.log(`\nPubblico ${label}: se npm mostra un link, aprilo e conferma il 2FA.`);
      interactive('npm', ['publish', tarball, '--access', 'public', '--registry', registry]);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (!dryRun) ensureNpmLogin();

if (!publishOnly) interactive('yarn', ['release-it', ...args]);

if (!dryRun) {
  const version = releaseTagAtHead();
  if (!version) {
    console.log('\nNessun tag di release su HEAD: la release non è stata completata, non pubblico nulla.');
  } else {
    publish();
    console.log(`\nRelease v${version} pubblicata su npm.`);
  }
}
