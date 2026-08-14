/**
 * Agent context: the session identity plus the running conversation the model
 * sees. Created once per chat session.
 */

import type { AuthContext, ConversationEntry } from '../types/index.js';

export class AgentContext {
  readonly auth: AuthContext;
  conversation: ConversationEntry[];

  constructor(auth: AuthContext) {
    this.auth = auth;
    this.conversation = [];
  }
}
