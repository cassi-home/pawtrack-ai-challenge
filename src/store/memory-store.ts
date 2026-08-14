/**
 * In-memory data store. Simulates a database.
 *
 * Do NOT modify this file. The bugs in this challenge live in the agent
 * runtime and the tools, not in the store.
 */

import type { Booking, Owner, Pet, Tenant } from '../types/index.js';
import { seedBookings, seedOwners, seedPets, seedTenants } from './seed.js';

class MemoryStore {
  private tenants = new Map<string, Tenant>();
  private owners = new Map<string, Owner>();
  private pets = new Map<string, Pet>();
  private bookings = new Map<string, Booking>();

  constructor() {
    for (const t of seedTenants) this.tenants.set(t.id, t);
    for (const o of seedOwners) this.owners.set(o.id, o);
    for (const p of seedPets) this.pets.set(p.id, p);
    for (const b of seedBookings) this.bookings.set(b.id, b);
  }

  getTenant(id: string): Tenant | undefined {
    return this.tenants.get(id);
  }

  getPet(id: string): Pet | undefined {
    return this.pets.get(id);
  }

  getBooking(id: string): Booking | undefined {
    return this.bookings.get(id);
  }

  getAllBookings(): Booking[] {
    return [...this.bookings.values()];
  }

  updateBooking(booking: Booking): void {
    this.bookings.set(booking.id, booking);
  }
}

export const store = new MemoryStore();
