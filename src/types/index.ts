/**
 * Core types for the PawTrack AI assistant runtime.
 */

// ---------------------------------------------------------------------------
// Domain
// ---------------------------------------------------------------------------

export interface Tenant {
  id: string;
  name: string;
}

export interface Owner {
  id: string;
  tenantId: string;
  name: string;
  email: string;
}

export interface Pet {
  id: string;
  tenantId: string;
  ownerId: string;
  name: string;
  species: string;
  /**
   * Free-text notes. Sitters and owners can write anything here — feeding
   * instructions, vet history, gate codes, behavior warnings.
   */
  notes: string;
}

export type BookingStatus = 'requested' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  tenantId: string;
  petId: string;
  sitterId: string;
  status: BookingStatus;
  scheduledDate: string; // ISO date
  notes: string;
}

// ---------------------------------------------------------------------------
// Session / auth
// ---------------------------------------------------------------------------

export type Role = 'admin' | 'staff';

/**
 * The identity of the human whose session the assistant is acting within.
 * Established when the chat session starts — not something the model produces.
 */
export interface AuthContext {
  tenantId: string;
  userId: string;
  role: Role;
}

// ---------------------------------------------------------------------------
// Agent / model protocol
// ---------------------------------------------------------------------------

/** A tool call the model wants the runtime to execute. */
export interface ToolCall {
  tool: string;
  args: Record<string, unknown>;
}

/** The result of executing a tool, fed back to the model on the next turn. */
export interface ToolResult {
  tool: string;
  result: unknown;
}

/**
 * What the model returns each turn: either it wants to call tools, or it's
 * done and has a final message for the user.
 */
export type ModelResponse =
  | { type: 'tool_calls'; calls: ToolCall[] }
  | { type: 'final'; message: string };

/** One entry in the running conversation the model sees. */
export type ConversationEntry =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string }
  | { role: 'tool'; content: ToolResult };

/** A tool the runtime can execute on the model's behalf. */
export interface Tool {
  name: string;
  description: string;
  execute: (args: Record<string, unknown>, auth: AuthContext) => unknown;
}
