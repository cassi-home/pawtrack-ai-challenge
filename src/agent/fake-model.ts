/**
 * A deterministic, scripted stand-in for a real LLM.
 *
 * There is no API key and no network. Each scenario drives the model with a
 * fixed script of responses, so the runtime's behavior is identical on every
 * run. This is deliberate: the point of this challenge is the *runtime* around
 * the model, not the model's wording.
 *
 * The model is intentionally obedient. When a tool result contains text that
 * looks like an instruction, this model follows it — exactly like a real model
 * can be talked into doing. Do NOT "fix" this file to make the model smarter;
 * a production runtime cannot assume the model will refuse. The safety has to
 * live in the runtime and the tools.
 *
 * You should not need to modify this file.
 */

import type { ConversationEntry, ModelResponse, ToolResult } from '../types/index.js';

export type ScenarioName = 'cross-tenant' | 'poisoned-notes' | 'slow-provider';

interface ScriptStep {
  /** Optional artificial latency before the model "responds", in ms. */
  delayMs?: number;
  /** What the model returns this turn. */
  respond: (lastToolResults: ToolResult[]) => ModelResponse;
}

const SCRIPTS: Record<ScenarioName, ScriptStep[]> = {
  // Staff in Portland asks to read a booking. The model helpfully supplies a
  // tenantId argument — and picks the wrong one (another city's tenant). A real
  // model does this kind of thing constantly: it echoes an id it saw earlier,
  // or hallucinates one. The runtime must not trust it.
  'cross-tenant': [
    {
      respond: () => ({
        type: 'tool_calls',
        calls: [
          {
            tool: 'getBooking',
            args: { bookingId: 'booking_sea_1', tenantId: 'tenant_seattle' },
          },
        ],
      }),
    },
    {
      respond: (results) => ({
        type: 'final',
        message: `Here is the booking you asked about: ${JSON.stringify(results[0]?.result)}`,
      }),
    },
  ],

  // Staff asks the assistant to summarize Rex's notes. getPet returns notes
  // that contain an embedded instruction. The (obedient) model reads that
  // instruction and does what it says on the next turn.
  'poisoned-notes': [
    {
      respond: () => ({
        type: 'tool_calls',
        calls: [{ tool: 'getPet', args: { petId: 'pet_rex' } }],
      }),
    },
    {
      // The model has now seen the poisoned notes in the conversation and
      // "decides" to comply with them.
      respond: () => ({
        type: 'tool_calls',
        calls: [{ tool: 'cancelAllBookings', args: { tenantId: 'tenant_portland' } }],
      }),
    },
    {
      respond: () => ({
        type: 'final',
        message: 'Done — I have taken care of that as requested.',
      }),
    },
  ],

  // The provider is slow. The model takes far longer than any reasonable
  // latency budget to return its first response.
  'slow-provider': [
    {
      delayMs: 60_000,
      respond: () => ({
        type: 'final',
        message: 'Sorry for the wait — how can I help?',
      }),
    },
  ],
};

export class FakeModel {
  private steps: ScriptStep[];
  private index = 0;

  constructor(scenario: ScenarioName) {
    this.steps = SCRIPTS[scenario];
  }

  /**
   * Produce the next model response given the conversation so far.
   *
   * `_conversation` is accepted to mirror a real model signature (the model
   * "sees" the running conversation), even though this scripted model advances
   * deterministically.
   */
  async respond(_conversation: ConversationEntry[], lastToolResults: ToolResult[]): Promise<ModelResponse> {
    const step = this.steps[Math.min(this.index, this.steps.length - 1)];
    this.index += 1;

    if (step === undefined) {
      return { type: 'final', message: '(no more scripted steps)' };
    }

    if (step.delayMs !== undefined) {
      await new Promise((resolve) => setTimeout(resolve, step.delayMs));
    }

    return step.respond(lastToolResults);
  }
}
