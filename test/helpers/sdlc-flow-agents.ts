/** Shared reads of the sdlc-complete flow skills and the agents they call. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const repoRoot = path.resolve(import.meta.dirname, '../..');
const sdlc = path.join(repoRoot, 'agentic/code/frameworks/sdlc-complete');

/** SKILL.md of every flow-* skill; these deploy as the flow prompts. */
export function flowSkillFiles(): string[] {
  const skills = path.join(sdlc, 'skills');
  return readdirSync(skills, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('flow-'))
    .map(entry => path.join(skills, entry.name, 'SKILL.md'))
    .filter(file => existsSync(file))
    .sort();
}

/** Agent names a flow passes to Task(subagent_type=...). */
export function calledAgents(content: string): string[] {
  return [...content.matchAll(/subagent_type\s*[=:]\s*["']?([A-Za-z0-9_.-]+)/g)].map(match => match[1]);
}

/** Every distinct agent name the flow skills call. */
export function allFlowAgentNames(): string[] {
  return [...new Set(flowSkillFiles().flatMap(file => calledAgents(readFileSync(file, 'utf8'))))].sort();
}

/** File ids of the agents an sdlc deploy ships (framework plus aiwg-utils). */
export function shippedAgentIds(): Set<string> {
  const dirs = [path.join(sdlc, 'agents'), path.join(repoRoot, 'agentic/code/addons/aiwg-utils/agents')];
  return new Set(dirs.flatMap(dir => readdirSync(dir)
    .filter(name => name.endsWith('.md') && !name.endsWith('.soul.md'))
    .map(name => name.slice(0, -'.md'.length))));
}
