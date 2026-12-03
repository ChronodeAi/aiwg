/**
 * The sdlc-accelerate state file must reach the next checkout: `--resume`
 * reads it from .aiwg/reports/accelerate-state.json. Neither the patterns
 * `aiwg use` appends to .gitignore nor the gitignore template may ignore it.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { AIWG_RUNTIME_PATTERNS } from '../../../src/config/gitignore.js';
import { repoRoot } from '../../helpers/sdlc-flow-agents.js';

const statePath = '.aiwg/reports/accelerate-state.json';
const template = path.join(repoRoot, 'agentic/code/frameworks/sdlc-complete/templates/aiwg-gitignore-template');

let repo: string;
beforeEach(() => {
  repo = mkdtempSync(path.join(tmpdir(), 'aiwg-state-ignore-'));
  spawnSync('git', ['init', '-q'], { cwd: repo });
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

const ignored = (file: string) => spawnSync('git', ['check-ignore', '-q', '--no-index', file], { cwd: repo }).status === 0;

describe('sdlc-accelerate state file', () => {
  it('is the path the skill names', () => {
    const skill = readFileSync(path.join(repoRoot, 'agentic/code/frameworks/sdlc-complete/skills/sdlc-accelerate/SKILL.md'), 'utf8');
    expect(skill).toContain(statePath);
  });

  it('is not ignored by the patterns aiwg use appends', () => {
    writeFileSync(path.join(repo, '.gitignore'), `${AIWG_RUNTIME_PATTERNS.join('\n')}\n`);
    expect(ignored('.aiwg/working/scratch.md')).toBe(true);
    expect(ignored(statePath)).toBe(false);
  });

  it('is not ignored by the "commit planning, ignore working files" template option', () => {
    const lines = readFileSync(template, 'utf8').split('\n');
    const start = lines.findIndex(line => line.includes('OPTION 2'));
    const end = lines.findIndex((line, index) => index > start && line.includes('OPTION 3'));
    writeFileSync(path.join(repo, '.gitignore'), `${lines.slice(start, end).join('\n')}\n`);
    expect(ignored('.aiwg/reports/lom-gate-report.md')).toBe(true);
    expect(ignored(statePath)).toBe(false);
  });
});
