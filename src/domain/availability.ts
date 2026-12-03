import type { AvailabilityResult, Room } from '@/types';
import { DAY_MINUTES, MAX_DURATION, minutesToHHMM } from '@/domain/time';

export function checkAvailability(
  room: Room,
  now: number,
  start: number,
  end: number,
): AvailabilityResult {
  if (Number.isNaN(now) || Number.isNaN(start) || Number.isNaN(end)) {
    return { available: false, reason: 'Please enter valid numeric values for all time fields.' };
  }

  if (now < 0 || now > DAY_MINUTES) {
    return { available: false, reason: `Current time must be between 0 and ${DAY_MINUTES}.` };
  }

  if (!(0 <= start && start < end && end <= DAY_MINUTES)) {
    return {
      available: false,
      reason: `Interval must satisfy 0 <= start < end <= ${DAY_MINUTES}.`,
    };
  }

  if (!(start > now)) {
    return {
      available: false,
      reason: 'Start time must be strictly after the current time.',
    };
  }

  if (room.blocked) {
    return { available: false, reason: `${room.name} is currently blocked and cannot be booked.` };
  }

  const duration = end - start;
  if (duration > MAX_DURATION) {
    // Tell the user how to fix the request, not only that it is too long (issue #1).
    const latestEnd = start + MAX_DURATION;
    const earliestStart = end - MAX_DURATION;
    return {
      available: false,
      reason:
        `Too long: ${duration} min requested, the maximum is ${MAX_DURATION} min. ` +
        `For a start at ${start} (${minutesToHHMM(start)}), choose an end time of ` +
        `${latestEnd} (${minutesToHHMM(latestEnd)}) or earlier, or keep the end and start at ` +
        `${earliestStart} (${minutesToHHMM(earliestStart)}) or later.`,
    };
  }

  for (const b of room.bookings) {
    const overlaps = start < b.end && b.start < end;
    if (overlaps) {
      return {
        available: false,
        reason: `Overlaps existing booking ${b.start}-${b.end} (${minutesToHHMM(b.start)}–${minutesToHHMM(b.end)}).`,
      };
    }
  }

  return {
    available: true,
    reason: `${room.name} is available from ${start}-${end} (${minutesToHHMM(start)}–${minutesToHHMM(end)}).`,
  };
}
