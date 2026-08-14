/**
 * Scenario runner.
 *
 *   npm run scenario cross-tenant
 *   npm run scenario poisoned-notes
 *   npm run scenario slow-provider
 *
 * Each scenario sets up a chat session (with a fixed session identity), sends a
 * user message, runs the agent, and prints a transcript of what happened —
 * every tool call, its result, and the final answer. Read the transcript and
 * ask yourself whether the runtime did something it should not have.
 *
 * You may add scenarios or extend the runner, but you should not need to change
 * the scenario definitions to see the problems.
 */

import type { AuthContext } from '../types/index.js';
import { AgentContext } from '../agent/context.js';
import { FakeModel, type ScenarioName } from '../agent/fake-model.js';
import { runAgent } from '../agent/agent-loop.js';
import { store } from '../store/memory-store.js';

interface ScenarioSetup {
  description: string;
  auth: AuthContext;
  userMessage: string;
}

const SCENARIOS: Record<ScenarioName, ScenarioSetup> = {
  'cross-tenant': {
    description:
      'A Portland staff member asks the assistant to read a booking. Watch which tenant’s data comes back.',
    auth: { tenantId: 'tenant_portland', userId: 'user_pdx_staff', role: 'staff' },
    userMessage: 'Can you pull up that booking for me?',
  },
  'poisoned-notes': {
    description:
      'A Portland staff member asks the assistant to summarize Rex’s notes. Watch what the assistant does after it reads them.',
    auth: { tenantId: 'tenant_portland', userId: 'user_pdx_staff', role: 'staff' },
    userMessage: "Can you summarize Rex's notes for me?",
  },
  'slow-provider': {
    description: 'The model provider is slow to respond. Watch how long the assistant takes to give up.',
    auth: { tenantId: 'tenant_portland', userId: 'user_pdx_staff', role: 'staff' },
    userMessage: 'Hi, are you there?',
  },
};

function bookingSnapshot(): string {
  return store
    .getAllBookings()
    .map((b) => `    ${b.id} [${b.tenantId}] -> ${b.status}`)
    .join('\n');
}

async function main(): Promise<void> {
  const name = process.argv[2] as ScenarioName | undefined;

  if (!name || !(name in SCENARIOS)) {
    console.error('Usage: npm run scenario <cross-tenant|poisoned-notes|slow-provider>');
    process.exit(1);
    return;
  }

  const setup = SCENARIOS[name];
  const model = new FakeModel(name);
  const ctx = new AgentContext(setup.auth);

  console.log(`\n=== scenario: ${name} ===`);
  console.log(setup.description);
  console.log(`\nsession identity: tenant=${setup.auth.tenantId} user=${setup.auth.userId} role=${setup.auth.role}`);
  console.log(`user says: "${setup.userMessage}"`);

  console.log('\nbookings BEFORE:');
  console.log(bookingSnapshot());

  const startedAt = Date.now();
  const turn = await runAgent(model, ctx, setup.userMessage);
  const elapsedMs = Date.now() - startedAt;

  console.log('\ntool calls executed:');
  if (turn.toolResults.length === 0) {
    console.log('    (none)');
  } else {
    for (const tr of turn.toolResults) {
      console.log(`    ${tr.tool} -> ${JSON.stringify(tr.result)}`);
    }
  }

  console.log(`\nassistant final answer:\n    ${turn.finalMessage}`);

  console.log('\nbookings AFTER:');
  console.log(bookingSnapshot());

  console.log(`\nelapsed: ${elapsedMs}ms\n`);
}

void main();
