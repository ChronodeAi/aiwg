/**
 * Previews write nothing: a dry run prints its plan and leaves the project,
 * the scratch HOME, and every provider untouched.
 *
 * Runs the built CLI (bin/aiwg.mjs; needs `npm run build:cli`). A fake
 * `claude` first on PATH records any launch.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { delimiter, join, relative } from 'node:path';
import { repoRoot } from '../helpers/sdlc-flow-agents.js';

let sandbox: string;
let home: string;
let project: string;
let launched: string;
let env: NodeJS.ProcessEnv;

function snapshot(root: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name);
      if (entry.isDirectory()) { out[`${relative(root, file)}/`] = ''; walk(file); }
      else out[relative(root, file)] = readFileSync(file, 'utf8');
    }
  };
  walk(root);
  return out;
}

function cli(args: string[]) {
  return spawnSync(process.execPath, [join(repoRoot, 'bin/aiwg.mjs'), ...args],
    { cwd: project, env, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024 });
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'aiwg-dry-run-'));
  home = join(sandbox, 'home');
  project = join(sandbox, 'project');
  launched = join(sandbox, 'claude-launched');
  const fakeBin = join(sandbox, 'bin');
  for (const dir of [home, project, fakeBin]) mkdirSync(dir, { recursive: true });
  writeFileSync(join(fakeBin, 'claude'), `#!/bin/sh\necho launched > "${launched}"\n`);
  chmodSync(join(fakeBin, 'claude'), 0o755);
  spawnSync('git', ['init', '-q'], { cwd: project });
  writeFileSync(join(project, 'README.md'), '# Fixture\n');
  // An inherited AIWG_ROOT would point the CLI at another checkout.
  const { AIWG_ROOT: _inheritedRoot, ...inherited } = process.env;
  env = {
    ...inherited,
    PATH: `${fakeBin}${delimiter}${process.env.PATH ?? ''}`,
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: join(home, '.config'),
    XDG_DATA_HOME: join(home, '.local/share'),
    XDG_CACHE_HOME: join(home, '.cache'),
    XDG_STATE_HOME: join(home, '.local/state'),
    AIWG_CONFIG: join(home, '.aiwg'),
    NO_UPDATE_NOTIFIER: '1',
  };
});
afterEach(() => rmSync(sandbox, { recursive: true, force: true }));

describe('dry runs write nothing', () => {
  it('aiwg sdlc-accelerate --dry-run prints the plan without launching an agent', () => {
    const homeBefore = snapshot(home);
    const projectBefore = snapshot(project);
    const result = cli(['sdlc-accelerate', 'A CLI that splits a restaurant bill', '--dry-run']);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('nothing was launched or written');
    expect(result.stdout).toContain('.aiwg/reports/accelerate-state.json');
    expect(existsSync(launched)).toBe(false);
    expect(snapshot(home)).toEqual(homeBefore);
    expect(snapshot(project)).toEqual(projectBefore);
  });

  it('aiwg use --dry-run leaves HOME and the project unchanged', () => {
    const homeBefore = snapshot(home);
    const projectBefore = snapshot(project);
    const result = cli(['use', 'sdlc', '--provider', 'omp', '--dry-run', '--yes']);
    expect(result.status, result.stderr).toBe(0);
    expect(existsSync(join(home, '.aiwg/installation.json'))).toBe(false);
    expect(snapshot(home)).toEqual(homeBefore);
    expect(snapshot(project)).toEqual(projectBefore);
  }, 300000);

  it('aiwg use --help writes no installation record', () => {
    for (const flag of ['--help', '-h']) {
      const result = cli(['use', flag]);
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toContain('aiwg use');
    }
    expect(snapshot(home)).toEqual({});
  });
});
