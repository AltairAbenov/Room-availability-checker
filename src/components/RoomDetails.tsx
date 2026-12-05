import { Lock, Projector, Presentation, Video, Monitor } from 'lucide-react';
import { minutesToHHMM } from '@/domain/time';
import DayTimeline from '@/components/DayTimeline';
import type { Booking, Equipment, Room } from '@/types';

const EQUIPMENT_ICON: Record<Equipment, typeof Projector> = {
  projector: Projector,
  whiteboard: Presentation,
  video: Video,
  computers: Monitor,
};

/** Read-only view of one room, styled like a door plate: status, equipment, the day and its bookings. */
export default function RoomDetails({ room, requested }: { room: Room; requested: Booking | null }) {
  return (
    <section
      key={room.id}
      className="animate-reveal rounded-2xl border border-line bg-white shadow-plate"
    >
      <h2 className="sr-only">Room details</h2>

      <div className="flex items-start justify-between gap-4 border-b border-line px-6 pb-5 pt-6 sm:px-7">
        <div>
          <p className="text-[2.5rem] font-semibold leading-none tracking-tight text-ink tabular">{room.id}</p>
          <p className="mt-2 text-sm text-ink-soft">{room.name}</p>
        </div>
        {room.blocked ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-clash-tint px-3 py-1 text-xs font-semibold text-clash">
            <Lock className="h-3.5 w-3.5" /> Blocked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-door-tint px-3 py-1 text-xs font-semibold text-door-dark">
            <span className="h-2 w-2 rounded-full bg-door" /> Open
          </span>
        )}
      </div>

      <div className="space-y-6 px-6 py-6 sm:px-7">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
          <dt className="text-ink-faint">Seats</dt>
          <dd className="font-medium text-ink tabular">{room.capacity}</dd>
          <dt className="text-ink-faint">Equipment</dt>
          <dd className="flex flex-wrap gap-1.5">
            {room.equipment.map((e) => {
              const Icon = EQUIPMENT_ICON[e];
              return (
                <span key={e} className="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-1 text-xs font-medium capitalize text-ink-soft">
                  <Icon className="h-3.5 w-3.5" /> {e}
                </span>
              );
            })}
          </dd>
        </dl>

        {room.blocked && (
          <p className="rounded-lg bg-clash-tint px-4 py-3 text-sm text-clash">
            This room is blocked and cannot be booked at this time.
          </p>
        )}

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">Today</h3>
          <DayTimeline bookings={room.bookings} requested={requested} blocked={room.blocked} />
        </div>

        <div>
          <h3 className="mb-2.5 text-sm font-semibold text-ink">Existing bookings</h3>
          {room.bookings.length === 0 ? (
            <p className="text-sm text-ink-faint">No existing bookings for this room.</p>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {room.bookings.map((b) => (
                <li key={`${b.start}-${b.end}`} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm font-medium text-ink tabular">
                    {minutesToHHMM(b.start)} – {minutesToHHMM(b.end)}
                  </span>
                  <span className="text-xs text-ink-faint tabular">
                    {b.start}–{b.end} min
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
