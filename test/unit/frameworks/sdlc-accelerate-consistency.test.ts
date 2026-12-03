/**
 * sdlc-accelerate has one definition.
 *
 * The sdlc-complete skill is the source of truth: it is what `aiwg use sdlc`
 * deploys as the sdlc-accelerate prompt. The aiwg-utils copy (installed with
 * the utilities addon and as a user-level skill) must not drift from it on
 * state path, gate words, or the agents it calls.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { calledAgents, repoRoot, shippedAgentIds } from '../../helpers/sdlc-flow-agents.js';

const source = path.join(repoRoot, 'agentic/code/frameworks/sdlc-complete/skills/sdlc-accelerate/SKILL.md');
const copies = [path.join(repoRoot, 'agentic/code/addons/aiwg-utils/skills/sdlc-accelerate/SKILL.md')];
const schema = path.join(repoRoot, 'agentic/code/frameworks/sdlc-complete/schemas/flows/accelerate-state.yaml');
const text = readFileSync(source, 'utf8');

describe('sdlc-accelerate definitions', () => {
  it('keeps every copy identical to the sdlc-complete source of truth', () => {
    for (const copy of copies) expect(readFileSync(copy, 'utf8'), path.relative(repoRoot, copy)).toBe(text);
  });

  it('keeps state only in .aiwg/reports/accelerate-state.json', () => {
    const statePaths = new Set([...text.matchAll(/\.aiwg\/[\w./-]*state[\w.-]*\.json/g)].map(match => match[0]));
    expect(statePaths).toEqual(new Set(['.aiwg/reports/accelerate-state.json']));
    expect(text).not.toContain('.aiwg/working/sdlc-accelerate');
  });

  it('uses the gate words of the state schema', () => {
    const enumValues = YAML.parse(readFileSync(schema, 'utf8')).$defs.gateState.properties.result.enum;
    expect(enumValues).toEqual(['PASS', 'CONDITIONAL', 'FAIL']);
    for (const word of enumValues) expect(text).toContain(`**${word}**`);
    expect(text).not.toMatch(/CONDITIONAL_PASS|\bBLOCKED\b/);
  });

  it('calls only agents that are defined', () => {
    const shipped = shippedAgentIds();
    const named = [...calledAgents(text), ...[...text.matchAll(/\bTask\(\s*([a-z][a-z0-9-]*)\s*\)/g)].map(match => match[1])];
    expect(named.filter(agent => !shipped.has(agent))).toEqual([]);
  });
});
