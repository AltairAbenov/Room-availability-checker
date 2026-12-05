import { useState, type ReactNode } from 'react';
import { DoorOpen } from 'lucide-react';
import { ROOMS } from '@/data/rooms';
import { checkAvailability } from '@/domain/availability';
import { filterRooms } from '@/domain/filters';
import { DAY_MINUTES } from '@/domain/time';
import RoomFilter from '@/components/RoomFilter';
import BookingPanel from '@/components/BookingPanel';
import RoomDetails from '@/components/RoomDetails';
import type { AvailabilityResult, Booking, Equipment } from '@/types';

/** Owns the screen state and composes the panels; no booking or filter rules live here. */
export default function App() {
  const [attendees, setAttendees] = useState<string>('10');
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [roomId, setRoomId] = useState<string>(ROOMS[0].id);
  const [now, setNow] = useState<string>('540');
  const [start, setStart] = useState<string>('660');
  const [end, setEnd] = useState<string>('720');
  // The result remembers which input produced it, so it disappears as soon as anything changes (F5).
  const [checked, setChecked] = useState<{ key: string; result: AvailabilityResult } | null>(null);

  const matching = filterRooms(ROOMS, { attendees: Number(attendees), equipment });
  // Only rooms in the filtered list can be selected: no silent fallback to a hidden room (R1).
  const room = matching.find((r) => r.id === roomId) ?? matching[0] ?? null;
  const key = room ? [room.id, now, start, end].join('|') : '';
  const result = checked && checked.key === key ? checked.result : null;

  // Preview of the typed slot for the timeline; shown only when it is a well-formed interval.
  const s = Number(start);
  const e = Number(end);
  const requested: Booking | null =
    start !== '' && end !== '' && Number.isFinite(s) && Number.isFinite(e) && s >= 0 && s < e && e <= DAY_MINUTES
      ? { start: s, end: e }
      : null;

  function toggleEquipment(item: Equipment) {
    setEquipment((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  }

  function handleCheck() {
    if (!room) return;
    setChecked({ key, result: checkAvailability(room, Number(now), Number(start), Number(end)) });
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center gap-4 sm:mb-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-door text-white">
            <DoorOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
              Smart Campus Room Availability
            </h1>
            <p className="mt-0.5 text-sm text-ink-soft sm:text-base">
              Find a room that fits your group, then check whether it is free for your time slot.
            </p>
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <section className="rounded-2xl border border-line bg-white px-6 py-6 shadow-plate sm:px-7">
            <h2 className="sr-only">Check a room</h2>
            <ol className="space-y-7">
              <Step n={1} title="What do you need?">
                <RoomFilter
                  attendees={attendees}
                  onAttendeesChange={setAttendees}
                  equipment={equipment}
                  onToggleEquipment={toggleEquipment}
                  rooms={matching}
                  selectedId={room ? room.id : null}
                  onSelect={setRoomId}
                />
              </Step>
              <Step n={2} title="When?">
                <BookingPanel
                  now={now}
                  start={start}
                  end={end}
                  onNowChange={setNow}
                  onStartChange={setStart}
                  onEndChange={setEnd}
                  onCheck={handleCheck}
                  result={result}
                  disabled={!room}
                />
              </Step>
            </ol>
          </section>

          <div className="lg:sticky lg:top-8">
            {room ? (
              <RoomDetails room={room} requested={requested} />
            ) : (
              <section className="flex min-h-[16rem] items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center text-sm text-ink-soft">
                No room selected — adjust the requirements to see matching rooms.
              </section>
            )}
          </div>
        </div>

        <footer className="mt-10 text-xs text-ink-faint">Fictional sample data only — no bookings are saved.</footer>
      </div>
    </div>
  );
}

/** One numbered step of the form: the steps really are done in this order. */
function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-x-3">
      <span
        aria-hidden
        className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-xs font-semibold text-ink-soft tabular"
      >
        {n}
      </span>
      <div>
        <h3 className="mb-4 pt-0.5 text-base font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </li>
  );
}
