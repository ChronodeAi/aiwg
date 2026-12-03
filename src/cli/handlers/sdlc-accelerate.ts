/**
 * SDLC Accelerate Handler
 *
 * Launches the SDLC Accelerate pipeline — taking a project from idea (or existing
 * codebase) to construction-ready by orchestrating intake → inception → elaboration
 * → construction prep via the sdlc-accelerate skill.
 *
 * Supports --provider to target any spawnable agent CLI, --dangerous to pass the
 * provider's unrestricted-mode flag, and --params for arbitrary provider-specific
 * args. IDE-integrated providers (copilot, cursor, etc.) receive guidance instead.
 *
 * @implements @docs/architecture/cli/adr-001-unified-extension-registry.md
 * @issue #485
 */

import { spawn } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import type { CommandHandler, HandlerContext, HandlerResult } from './types.js';
import {
  parseAgentSpawnFlags,
  buildAgentArgs,
  getProviderConfig,
  isSpawnableProvider,
  dangerousWarning,
  spawnableProviders,
} from '../agent-spawn.js';

export class SdlcAccelerateHandler implements CommandHandler {
  id = 'sdlc-accelerate';
  name = 'SDLC Accelerate';
  description = 'End-to-end SDLC ramp-up from idea to construction-ready';
  category = 'orchestration' as const;
  aliases = ['sdlc-accelerate'];

  async execute(ctx: HandlerContext): Promise<HandlerResult> {
    const { opts, remaining } = parseAgentSpawnFlags(ctx.args);

    if (remaining.includes('--help') || remaining.includes('-h')) {
      return { exitCode: 0, message: this.getHelpText() };
    }

    const provider = opts.provider ?? 'claude';
    const config = getProviderConfig(provider);

    // A dry run prints the plan here: launching the agent would let it start
    // a session and write its own state (for claude, ~/.claude.json).
    if (remaining.includes('--dry-run')) {
      return { exitCode: 0, message: this.getDryRunPlan(remaining, ctx.cwd, config.name, this.buildPrompt(remaining.filter(arg => arg !== '--dry-run'))) };
    }

    // IDE-integrated providers can't be spawned — print guidance instead
    if (!isSpawnableProvider(provider)) {
      const prompt = this.buildPrompt(remaining);
      return {
        exitCode: 0,
        message: [
          `Provider '${config.name}' is not spawnable from the CLI.`,
          config.guidanceMessage ?? '',
          '',
          `Run this in your IDE or agent panel:`,
          `  ${prompt}`,
        ].join('\n'),
      };
    }

    // Warn if --dangerous was requested but provider doesn't support it
    const warn = dangerousWarning(provider);
    if (opts.dangerous && warn) {
      console.warn(`Warning: ${warn}`);
    }

    const prompt = this.buildPrompt(remaining);
    const agentArgs = buildAgentArgs(prompt, opts);

    return this.spawnAgent(config.binary!, agentArgs, prompt);
  }

  private buildPrompt(remaining: string[]): string {
    const positional = remaining.filter(a => !a.startsWith('-')).join(' ');
    const flags = remaining.filter(a => a.startsWith('-')).join(' ');
    return positional
      ? `/sdlc-accelerate ${positional}${flags ? ' ' + flags : ''}`
      : `/sdlc-accelerate${flags ? ' ' + flags : ''}`;
  }

  private getDryRunPlan(remaining: string[], cwd: string, providerName: string, prompt: string): string {
    const codebaseIndex = remaining.indexOf('--from-codebase');
    const codebase = codebaseIndex >= 0 ? remaining[codebaseIndex + 1] : undefined;
    const skipIndex = remaining.indexOf('--skip-to');
    const skipTo = skipIndex >= 0 ? remaining[skipIndex + 1] : undefined;
    const hasWorkspace = existsSync(path.join(cwd, '.aiwg'));
    const entry = remaining.includes('--resume')
      ? `resume (${hasWorkspace ? 'continue from the next incomplete phase in .aiwg/reports/accelerate-state.json' : 'no .aiwg/ here, so there is nothing to resume'})`
      : skipTo ? `skip to ${skipTo} (prerequisites are checked first)`
        : codebase ? `existing codebase at ${codebase} (/intake-from-codebase --path ${codebase})`
          : '/intake-wizard with the project description';
    return [
      'SDLC Accelerate pipeline (dry run: nothing was launched or written)',
      '',
      `Entry: ${entry}`,
      '',
      'Phase 1  Intake: /intake-wizard or /intake-from-codebase, then flow-concept-to-inception',
      'Phase 2  LOM gate: /flow-gate-check inception (PASS / CONDITIONAL / FAIL)',
      'Phase 3  Elaboration: flow-inception-to-elaboration, then /flow-gate-check elaboration (ABM gate)',
      'Phase 4  Construction prep: flow-elaboration-to-construction',
      'Phase 5  Construction Ready Brief: .aiwg/reports/construction-ready-brief.md',
      '',
      'State file: .aiwg/reports/accelerate-state.json',
      `To run it, drop --dry-run; AIWG then starts ${providerName} with:`,
      `  ${prompt}`,
    ].join('\n');
  }

  private spawnAgent(binary: string, args: string[], prompt: string): Promise<HandlerResult> {
    return new Promise<HandlerResult>((resolve) => {
      try {
        const child = spawn(binary, args, {
          stdio: 'inherit',
          env: process.env,
        });

        child.on('close', (code) => {
          resolve({ exitCode: code ?? 0 });
        });

        child.on('error', (err) => {
          if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
            resolve({
              exitCode: 1,
              message: this.getNotFoundMessage(binary, prompt),
            });
          } else {
            resolve({
              exitCode: 1,
              message: `Failed to launch ${binary}: ${err.message}\n\n${this.getNotFoundMessage(binary, prompt)}`,
              error: err,
            });
          }
        });
      } catch (err) {
        resolve({
          exitCode: 1,
          message: `Failed to start SDLC pipeline: ${err instanceof Error ? err.message : String(err)}\n\n${this.getNotFoundMessage(binary, prompt)}`,
          error: err instanceof Error ? err : new Error(String(err)),
        });
      }
    });
  }

  private getNotFoundMessage(binary: string, prompt: string): string {
    return `'${binary}' not found. Install the provider CLI and try again.\nTo run manually, open the agent and run:\n  ${prompt}`;
  }

  private getHelpText(): string {
    const spawnable = spawnableProviders().join(', ');
    return `
SDLC Accelerate — End-to-end SDLC ramp-up

USAGE:
  aiwg sdlc-accelerate "<description>" [options]
  aiwg sdlc-accelerate --from-codebase <path> [options]
  aiwg sdlc-accelerate --resume

ARGUMENTS:
  <description>           Project description (idea entry)

PIPELINE OPTIONS:
  --from-codebase <path>  Scan existing codebase instead of starting from idea
  --interactive           Full interactive mode at every step
  --guidance "text"       Project-level guidance for all phases
  --auto                  Auto-proceed on CONDITIONAL gates
  --dry-run               Print the pipeline plan and exit; starts no agent
  --skip-to <phase>       Jump to phase: inception, elaboration, construction
  --resume                Resume from detected current phase

AGENT OPTIONS:
  --provider <name>       Agent system to use (default: claude)
                          Spawnable: ${spawnable}
                          IDE-integrated (guidance only): copilot, cursor, factory, warp, devin
  --dangerous             Enable unrestricted mode (skips permission prompts).
                          Maps to the provider's native flag — e.g. claude gets
                          --dangerously-skip-permissions, codex gets
                          --dangerously-bypass-approvals-and-sandbox.
                          Has no effect on providers that don't support it.
  --params "<args>"       Pass arbitrary args directly to the agent binary.
                          Appended verbatim after all other flags. You are
                          responsible for correctness. Quoted segments preserved.

EXAMPLES:
  aiwg sdlc-accelerate "Customer portal with real-time chat"
  aiwg sdlc-accelerate --from-codebase ./src "E-commerce platform"
  aiwg sdlc-accelerate --resume
  aiwg sdlc-accelerate --dry-run "Mobile banking app"
  aiwg sdlc-accelerate "My project" --dangerous
  aiwg sdlc-accelerate "My project" --provider opencode
  aiwg sdlc-accelerate "My project" --params "--output-format json"
  aiwg sdlc-accelerate "My project" --dangerous --params "--verbose"

PIPELINE:
  Intake → LOM Gate → Elaboration → ABM Gate → Construction Prep → Brief
`;
  }
}

export const sdlcAccelerateHandler = new SdlcAccelerateHandler();
