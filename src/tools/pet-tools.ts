/**
 * Pet tools the assistant can call.
 */

import type { Tool } from '../types/index.js';
import { store } from '../store/memory-store.js';

/** Get a pet's profile, including its free-text notes. */
export const getPet: Tool = {
  name: 'getPet',
  description: 'Get a pet profile by id, including notes. Args: { petId: string }',
  execute: (args, _auth) => {
    const petId = String(args.petId ?? '');
    const pet = store.getPet(petId);
    if (!pet) {
      return { error: 'Pet not found' };
    }
    // Return the full profile. `notes` is whatever the owner typed.
    return pet;
  },
};

export const petTools: Tool[] = [getPet];
