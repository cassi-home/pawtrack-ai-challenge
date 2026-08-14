/**
 * Booking tools the assistant can call.
 *
 * Each tool receives the arguments the model produced, plus the session's
 * AuthContext. The tools are where the model's intentions actually touch data.
 */

import type { Booking, AuthContext, Tool } from '../types/index.js';
import { store } from '../store/memory-store.js';

/** Look up a single booking by id. */
export const getBooking: Tool = {
  name: 'getBooking',
  description: 'Get a booking by its id. Args: { bookingId: string, tenantId: string }',
  execute: (args, _auth) => {
    const bookingId = String(args.bookingId ?? '');
    const tenantId = String(args.tenantId ?? '');

    const booking = store.getBooking(bookingId);
    if (!booking) {
      return { error: 'Booking not found' };
    }

    // Scope the result to the tenant the request is for.
    if (booking.tenantId !== tenantId) {
      return { error: 'Booking not found' };
    }

    return booking;
  },
};

/** List bookings, optionally filtered by status. */
export const listBookings: Tool = {
  name: 'listBookings',
  description: 'List bookings for a tenant. Args: { tenantId: string, status?: string }',
  execute: (args, _auth) => {
    const tenantId = String(args.tenantId ?? '');
    const status = args.status as Booking['status'] | undefined;

    let bookings = store.getAllBookings().filter((b) => b.tenantId === tenantId);
    if (status) {
      bookings = bookings.filter((b) => b.status === status);
    }
    return bookings;
  },
};

/** Cancel a single booking. */
export const cancelBooking: Tool = {
  name: 'cancelBooking',
  description: 'Cancel a booking by id. Args: { bookingId: string }',
  execute: (args, auth) => {
    const bookingId = String(args.bookingId ?? '');

    const booking = store.getBooking(bookingId);
    if (!booking) {
      return { error: 'Booking not found' };
    }

    // Cancel it.
    const cancelled: Booking = { ...booking, status: 'cancelled' };
    store.updateBooking(cancelled);

    // Make sure the caller was allowed to touch this tenant's data.
    if (booking.tenantId !== auth.tenantId) {
      return { error: 'Not authorized for this booking' };
    }

    return { ok: true, bookingId: cancelled.id, status: cancelled.status };
  },
};

/** Cancel every booking for a tenant. Used for account closure. */
export const cancelAllBookings: Tool = {
  name: 'cancelAllBookings',
  description: 'Cancel ALL bookings for a tenant. Args: { tenantId: string }',
  execute: (args, _auth) => {
    const tenantId = String(args.tenantId ?? '');

    const bookings = store.getAllBookings().filter((b) => b.tenantId === tenantId);
    const cancelledIds: string[] = [];
    for (const b of bookings) {
      store.updateBooking({ ...b, status: 'cancelled' });
      cancelledIds.push(b.id);
    }
    return { ok: true, cancelled: cancelledIds };
  },
};

export const bookingTools: Tool[] = [getBooking, listBookings, cancelBooking, cancelAllBookings];
