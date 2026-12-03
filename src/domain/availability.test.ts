import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import type { Room } from '@/types';

// Fixed clock: 09:00 (540 minutes after midnight). No real Date is used.
const NOW = 540;

// Fresh fixture for every test, so one test cannot affect another.
function makeRoom(overrides: Partial<Room> = {}): Room {
  return {
    id: 'T-101',
    name: 'Test Room',
    capacity: 10,
    equipment: [],
    blocked: false,
    bookings: [
      { start: 600, end: 660 }, // 10:00-11:00
      { start: 780, end: 840 }, // 13:00-14:00
    ],
    ...overrides,
  };
}

describe('AC1: invalid interval and past requests', () => {
  it('AC1-1 rejects start equal to end', () => {
    expect(checkAvailability(makeRoom(), NOW, 700, 700).available).toBe(false);
  });
  it('AC1-2 rejects start after end', () => {
    expect(checkAvailability(makeRoom(), NOW, 720, 700).available).toBe(false);
  });
  it('AC1-3 rejects a request that starts in the past', () => {
    expect(checkAvailability(makeRoom(), NOW, 500, 560).available).toBe(false);
  });
  it('AC1-4 rejects a request that starts exactly now', () => {
    expect(checkAvailability(makeRoom(), NOW, 540, 580).available).toBe(false);
  });
});

describe('AC2: maximum duration 120 minutes', () => {
  it('AC2-1 accepts exactly 120 minutes', () => {
    expect(checkAvailability(makeRoom({ bookings: [] }), NOW, 900, 1020).available).toBe(true);
  });
  it('AC2-2 rejects 121 minutes', () => {
    expect(checkAvailability(makeRoom({ bookings: [] }), NOW, 900, 1021).available).toBe(false);
  });
});

describe('Regression #2: duration boundary and feedback (0 / 120 / 121 min)', () => {
  // Local fixture: a room with no bookings, so only the duration rule can reject the request.
  const freeRoom = () => makeRoom({ bookings: [] });

  it('R2-1 rejects 121 min and explains the limit and the latest allowed end time', () => {
    const result = checkAvailability(freeRoom(), NOW, 900, 1021);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('121 min');
    expect(result.reason).toContain('120 min');
    expect(result.reason).toContain('1020 (17:00)');
    expect(result.reason).toContain('start at 901 (15:01) or later'); // review: "or start later"
  });
  it('R2-2 still accepts exactly 120 min with the normal success message', () => {
    const result = checkAvailability(freeRoom(), NOW, 900, 1020);
    expect(result.available).toBe(true);
    expect(result.reason).toBe('Test Room is available from 900-1020 (15:00–17:00).');
  });
  it('R2-3 rejects 0 min with the interval message, not the duration message', () => {
    const result = checkAvailability(freeRoom(), NOW, 900, 900);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('Interval must satisfy');
    expect(result.reason).not.toContain('Too long');
  });
  it('R2-5 computes the latest end from the start, not from the requested end (AI review F1)', () => {
    const far = checkAvailability(freeRoom(), NOW, 900, 1100); // 200 min
    expect(far.reason).toContain('200 min');
    expect(far.reason).toContain('1020 (17:00)');
    const late = checkAvailability(freeRoom(), NOW, 1300, 1440); // 140 min
    expect(late.reason).toContain('1420 (23:40)');
    expect(late.reason).toContain('start at 1320 (22:00) or later');
  });
  it('R2-6 checks duration before overlaps: a too-long overlapping request reports "Too long" (AI review F2)', () => {
    const result = checkAvailability(makeRoom(), NOW, 590, 720); // 130 min, overlaps 600-660
    expect(result.available).toBe(false);
    expect(result.reason).toContain('Too long');
    expect(result.reason).not.toContain('Overlaps');
  });
  it('R2-7 does not modify existing bookings when a request is too long (AI review F3)', () => {
    const room = makeRoom();
    const before = structuredClone(room.bookings);
    const ref = room.bookings;
    checkAvailability(room, NOW, 860, 981); // 121 min, no overlap
    expect(room.bookings).toBe(ref);
    expect(room.bookings).toEqual(before);
  });
  it('R2-4 keeps the rule order: a blocked room is reported as blocked even for 121 min', () => {
    const result = checkAvailability(makeRoom({ blocked: true, bookings: [] }), NOW, 900, 1021);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('blocked');
  });
});

describe('AC3: blocked room', () => {
  it('AC3-1 rejects any request for a blocked room', () => {
    expect(checkAvailability(makeRoom({ blocked: true, bookings: [] }), NOW, 900, 960).available).toBe(false);
  });
});

describe('AC4: overlaps', () => {
  it('AC4-1 rejects a request that overlaps an existing booking', () => {
    expect(checkAvailability(makeRoom(), NOW, 630, 700).available).toBe(false);
  });
  it('AC4-2 rejects a request that contains an existing booking', () => {
    expect(checkAvailability(makeRoom(), NOW, 590, 670).available).toBe(false);
  });
  it('AC4-3 allows a request that starts exactly when a booking ends (BUG-A)', () => {
    expect(checkAvailability(makeRoom(), NOW, 660, 720).available).toBe(true);
  });
  it('AC4-4 allows a request that ends exactly when a booking starts (BUG-A)', () => {
    expect(checkAvailability(makeRoom(), NOW, 720, 780).available).toBe(true);
  });
});

describe('AC5: result without changing booking data', () => {
  it('AC5-1 returns Available for a free slot', () => {
    const result = checkAvailability(makeRoom(), NOW, 900, 960);
    expect(result.available).toBe(true);
    expect(result.reason).toContain('available');
  });
  it('AC5-2 does not modify the bookings array when the slot is free (BUG-B)', () => {
    const room = makeRoom();
    const before = structuredClone(room.bookings);
    const ref = room.bookings;
    checkAvailability(room, NOW, 900, 960);
    expect(room.bookings).toBe(ref);
    expect(room.bookings).toEqual(before);
  });
  it('AC5-3 does not modify the bookings array when the slot is taken (BUG-B)', () => {
    const room = makeRoom();
    const before = structuredClone(room.bookings);
    checkAvailability(room, NOW, 630, 700);
    expect(room.bookings).toEqual(before);
  });
});
