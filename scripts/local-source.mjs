import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const siteRoot = fileURLToPath(new URL('../', import.meta.url));
const normalize = url => url.trim().replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '');

export function localSource(name, override, repository) {
  const commonDir = execFileSync('git', ['-C', siteRoot, 'rev-parse', '--path-format=absolute', '--git-common-dir'], {encoding: 'utf8'}).trim();
  const source = path.resolve(override || path.join(commonDir, '..', '..', name));
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-C', source, ...args], {
    env: {...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: ''},
    maxBuffer: 16 * 1024 * 1024,
  });
  assert.equal(normalize(git('config', '--get', 'remote.origin.url').toString()), normalize(repository), `Unexpected origin for ${source}`);
  return git;
}
