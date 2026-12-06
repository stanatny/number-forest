import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, '.local', 'site');
const runtime = ['index.html', 'src', 'styles', 'assets', 'sw.js', 'LICENSE'];
const releaseInputs = [...runtime, 'package.json', 'scripts/build-site.mjs', 'scripts/image-cache.mjs', 'scripts/english-directory.cjs', 'scripts/ai-art-cache.cjs', 'scripts/preschool-cache.mjs'];
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) throw new Error('package.json must contain a valid release version.');
function checkVersion(location, actual) {
  if (actual !== version) throw new Error(`${location}: expected release ${version}, found ${actual ?? 'no version'}.`);
}
const release = JSON.parse(await readFile(path.join(root, 'src/release.json'), 'utf8'));
checkVersion('src/release.json', release.version);
for (const file of ['src/cache.js', 'sw.js']) {
  const script = await readFile(path.join(root, file), 'utf8');
  checkVersion(file, script.match(/^\s*const version\s*=\s*['"]([^'"]+)['"]/im)?.[1]);
}
for (const entry of ['index.html', 'src/english.html', 'src/family-plans.html']) {
  const html = await readFile(path.join(root, entry), 'utf8');
  for (const [, href] of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) {
    const resource = new URL(href, 'https://number-forest.invalid/');
    if (/\.(js|css)$/.test(resource.pathname)) checkVersion(entry + ' (' + href + ')', resource.searchParams.get('v'));
  }
}
execFileSync(process.execPath, ['scripts/english-directory.cjs', '--check'], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/image-cache.mjs', '--check'], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/image-cache.mjs', '--audio', '--check'], { cwd: root, stdio: 'inherit' });
const changes = execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', ...releaseInputs], { cwd: root, encoding: 'utf8' });
if (changes.trim()) throw new Error('Commit the runtime files before preparing a release snapshot.');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of runtime) await cp(path.join(root, entry), path.join(output, entry), { recursive: true });
await writeFile(path.join(output, '.nojekyll'), '');
await writeFile(path.join(output, 'version.json'), JSON.stringify({ version, sourceCommit: commit }, null, 2) + '\n');
console.log(`Static site prepared in ${output}\nSource commit: ${commit}`);
