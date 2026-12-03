/**
 * Every agent an sdlc-complete flow delegates to must be shipped.
 *
 * Flows call agents by file id (`Task(subagent_type="requirements-analyst")`).
 * A name with no agent file fails at dispatch on every provider that looks
 * agents up by name, so the flow step never runs.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { calledAgents, flowSkillFiles, shippedAgentIds } from '../../helpers/sdlc-flow-agents.js';

describe('sdlc-complete flow agents', () => {
  it('finds the flows and their agent calls', () => {
    const files = flowSkillFiles();
    expect(files.length).toBeGreaterThan(20);
    expect(files.flatMap(file => calledAgents(readFileSync(file, 'utf8'))).length).toBeGreaterThan(100);
  });

  it('calls only agents that are defined', () => {
    const shipped = shippedAgentIds();
    const missing = flowSkillFiles().flatMap(file => calledAgents(readFileSync(file, 'utf8'))
      .filter(agent => !shipped.has(agent))
      .map(agent => `${path.basename(path.dirname(file))}: ${agent}`));
    expect([...new Set(missing)]).toEqual([]);
  });
});
