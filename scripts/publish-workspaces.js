const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const registry = 'https://registry.npmjs.org/';
const dryRun = process.argv.includes('--dry-run');
const root = path.join(__dirname, '..');

// release-it runs hooks without a TTY, so npm could not ask for login, OTP
// or security key. Attach it to the terminal when there is one.
function terminalStdio() {
  try {
    const input = fs.openSync('/dev/tty', 'r');
    const output = fs.openSync('/dev/tty', 'w');
    return [input, output, output];
  } catch {
    return 'inherit';
  }
}

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function publicWorkspaces() {
  const dirs = fs
    .readdirSync(path.join(root, 'packages'))
    .map(dir => path.join(root, 'packages', dir))
    .filter(dir => fs.existsSync(path.join(dir, 'package.json')));
  const workspaces = dirs
    .map(dir => ({
      dir,
      pkg: JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')),
    }))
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
    run('npm', ['whoami', '--registry', registry]);
  } catch {
    console.log('Login su npm richiesto.');
    execFileSync('npm', ['login', '--auth-type=web', '--registry', registry], {
      cwd: root,
      stdio: terminalStdio(),
    });
  }
}

if (!dryRun) ensureNpmLogin();

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'memori-publish-'));

for (const { dir, pkg } of publicWorkspaces()) {
  const label = `${pkg.name}@${pkg.version}`;

  if (isPublished(pkg.name, pkg.version)) {
    console.log(`${label} è già su npm, salto.`);
    continue;
  }

  // `yarn pack` rewrites `workspace:*` ranges; npm would ship them verbatim.
  const tarball = path.join(tmp, `${pkg.name.replace(/[@/]/g, '-')}.tgz`);
  try {
    run('yarn', ['pack', '--out', tarball], { cwd: dir });
  } catch (error) {
    console.error(error.stdout || '', error.stderr || '');
    throw new Error(`yarn pack fallito per ${label}`);
  }

  console.log(`Pubblico ${label}...`);
  execFileSync(
    'npm',
    [
      'publish',
      tarball,
      '--access',
      'public',
      '--registry',
      registry,
      ...(dryRun ? ['--dry-run'] : []),
    ],
    { cwd: root, stdio: terminalStdio() }
  );
}

fs.rmSync(tmp, { recursive: true, force: true });
