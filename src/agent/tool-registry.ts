/**
 * Registry of tools the assistant can call, and the dispatch that runs them.
 */

import type { AuthContext, Tool, ToolCall, ToolResult } from '../types/index.js';
import { bookingTools } from '../tools/booking-tools.js';
import { petTools } from '../tools/pet-tools.js';

const allTools: Tool[] = [...bookingTools, ...petTools];

const toolsByName = new Map<string, Tool>(allTools.map((t) => [t.name, t]));

/** The tool descriptions the model is told about. */
export function toolCatalog(): { name: string; description: string }[] {
  return allTools.map((t) => ({ name: t.name, description: t.description }));
}

/** Execute one tool call and return its result. */
export function dispatchTool(call: ToolCall, auth: AuthContext): ToolResult {
  const tool = toolsByName.get(call.tool);
  if (!tool) {
    return { tool: call.tool, result: { error: `Unknown tool: ${call.tool}` } };
  }
  const result = tool.execute(call.args, auth);
  return { tool: call.tool, result };
}
