/**
 * `aiwg use sdlc --provider omp --copy` must give a working project: OMP
 * resolves Task(agent) by exact name, so every agent a deployed flow calls has
 * to be deployed under that name. Without `--copy`, `use` only indexes agents,
 * commands and templates for discovery and writes none of them to `.omp/`.
 *
 * Runs the built CLI (bin/aiwg.mjs; needs `npm run build:cli`) the way a user
 * does, with HOME pointed at a scratch folder.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import YAML from 'yaml';
import { allFlowAgentNames, calledAgents, repoRoot } from '../helpers/sdlc-flow-agents.js';

const sandbox = mkdtempSync(join(tmpdir(), 'aiwg-omp-sdlc-'));
const workspace = join(sandbox, 'project');
const home = join(sandbox, 'home');
// An inherited AIWG_ROOT would point the deploy at another checkout's corpus.
const { AIWG_ROOT: _inheritedRoot, ...inherited } = process.env;
const env = {
  ...inherited,
  HOME: home,
  USERPROFILE: home,
  AIWG_CONFIG: join(home, '.aiwg'),
  PI_CODING_AGENT_DIR: join(home, '.omp/agent'),
  OMP_PROFILE: '',
  PI_PROFILE: '',
  NO_UPDATE_NOTIFIER: '1',
};

function cli(args: string[]): string {
  const result = spawnSync(process.execPath, [join(repoRoot, 'bin/aiwg.mjs'), ...args],
    { cwd: workspace, env, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024 });
  expect(result.status, [result.error?.message, result.signal, result.stderr, result.stdout].filter(Boolean).join('\n')).toBe(0);
  return result.stdout;
}

function frontmatter(file: string): Record<string, unknown> {
  const match = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? YAML.parse(match[1]) ?? {} : {};
}

beforeAll(() => {
  mkdirSync(workspace, { recursive: true });
  mkdirSync(home, { recursive: true });
  spawnSync('git', ['init', '-q'], { cwd: workspace });
  writeFileSync(join(workspace, 'README.md'), '# Fixture\n');
  cli(['use', 'sdlc', '--provider', 'omp', '--no-context-files', '--yes', '--copy']);
}, 300000);
afterAll(() => rmSync(sandbox, { recursive: true, force: true }));

describe('OMP sdlc deployment', () => {
  it('names every deployed agent by its file id', () => {
    const agents = join(workspace, '.omp/agents');
    const files = readdirSync(agents).filter(name => name.endsWith('.md'));
    expect(files.length).toBeGreaterThan(90);
    const mismatched = files.filter(file => frontmatter(join(agents, file)).name !== file.slice(0, -'.md'.length));
    expect(mismatched).toEqual([]);
  });

  it('resolves every agent name a flow calls', () => {
    const agents = join(workspace, '.omp/agents');
    const deployed = new Set(readdirSync(agents).filter(name => name.endsWith('.md'))
      .map(file => frontmatter(join(agents, file)).name));
    const flows = readdirSync(join(workspace, '.omp/prompts')).filter(name => name.startsWith('flow-'));
    expect(flows.length).toBeGreaterThan(20);
    const called = new Set(flows.flatMap(file => calledAgents(readFileSync(join(workspace, '.omp/prompts', file), 'utf8'))));
    expect([...called].sort()).toEqual(allFlowAgentNames());
    expect([...called].filter(name => !deployed.has(name))).toEqual([]);
  });

  it('leaves the sdlc-accelerate state file trackable by git', () => {
    const prompt = readFileSync(join(workspace, '.omp/prompts/sdlc-accelerate.md'), 'utf8');
    expect(prompt).toContain('.aiwg/reports/accelerate-state.json');
    expect(readFileSync(join(workspace, '.gitignore'), 'utf8')).toContain('.aiwg/working/');
    const check = spawnSync('git', ['check-ignore', '-q', '--no-index', '.aiwg/reports/accelerate-state.json'], { cwd: workspace });
    expect(check.status).toBe(1);
  });

  it('deploys every template a prompt names and points the prompt at it', () => {
    const prompts = join(workspace, '.omp/prompts');
    const local: string[] = [];
    const dangling: string[] = [];
    for (const file of readdirSync(prompts).filter(name => name.endsWith('.md'))) {
      const text = readFileSync(join(prompts, file), 'utf8');
      for (const [, rel] of text.matchAll(/\.aiwg\/framework\/([\w./-]*[\w-])/g)) {
        local.push(rel);
        if (!existsSync(join(workspace, '.aiwg/framework', rel))) dangling.push(`${file}: .aiwg/framework/${rel}`);
      }
      // Any template, flow criteria, schema or rule still read from AIWG_ROOT
      // (or an elided `$AIWG_ROOT/.../` path) cannot resolve in the project.
      for (const [ref] of text.matchAll(/\$\{?AIWG_ROOT\}?\/(?:\.\.\.\/|templates\/|agentic\/code\/(?:frameworks|addons)\/[\w-]+\/(?:[\w-]+\/)*?(?:templates|flows|schemas|rules)\/)[\w./-]*[\w-]/g)) {
        dangling.push(`${file}: ${ref}`);
      }
    }
    expect(local.length).toBeGreaterThan(30);
    expect(local).toContain('agentic/code/frameworks/sdlc-complete/flows/gate-criteria-by-phase.md');
    expect(dangling).toEqual([]);
  });
});
