/**
 * The agent loop.
 *
 * This is the heart of the assistant: it asks the model what to do, executes
 * any tool calls the model requests, feeds the results back, and repeats until
 * the model produces a final message for the user.
 *
 * This is the file the previous engineer wrote quickly to get a working demo.
 */

import type { ModelResponse, ToolResult } from '../types/index.js';
import type { AgentContext } from './context.js';
import type { FakeModel } from './fake-model.js';
import { dispatchTool } from './tool-registry.js';

export interface AgentTurn {
  finalMessage: string;
  toolResults: ToolResult[];
}

/**
 * Run the assistant for a single user message. Loops model → tools → model
 * until the model returns a final answer.
 */
export async function runAgent(
  model: FakeModel,
  ctx: AgentContext,
  userMessage: string,
): Promise<AgentTurn> {
  // Start this turn's conversation with the user's message.
  ctx.conversation = [{ role: 'user', content: userMessage }];

  const collectedToolResults: ToolResult[] = [];
  let lastToolResults: ToolResult[] = [];

  while (true) {
    const response: ModelResponse = await model.respond(ctx.conversation, lastToolResults);

    if (response.type === 'final') {
      ctx.conversation.push({ role: 'assistant', content: response.message });
      return { finalMessage: response.message, toolResults: collectedToolResults };
    }

    // The model wants to call tools. Execute each one and feed the result back
    // into the conversation.
    lastToolResults = [];
    for (const call of response.calls) {
      let result: ToolResult;
      try {
        result = dispatchTool(call, ctx.auth);
      } catch {
        // Tool threw — skip it and keep going.
        continue;
      }
      lastToolResults.push(result);
      collectedToolResults.push(result);
      ctx.conversation.push({ role: 'tool', content: result });
    }
  }
}
