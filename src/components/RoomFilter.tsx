import { Check, ChevronDown, SearchX, Users } from 'lucide-react';
import { EQUIPMENT_OPTIONS } from '@/domain/filters';
import type { Equipment, Room } from '@/types';

interface RoomFilterProps {
  attendees: string;
  onAttendeesChange: (v: string) => void;
  equipment: Equipment[];
  onToggleEquipment: (item: Equipment) => void;
  /** Rooms that already satisfy the requirements (F1, F2). */
  rooms: Room[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Requirements (attendees, equipment) and the list of matching rooms, or an empty state (F4). */
export default function RoomFilter({
  attendees,
  onAttendeesChange,
  equipment,
  onToggleEquipment,
  rooms,
  selectedId,
  onSelect,
}: RoomFilterProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-[9rem_1fr]">
        <div>
          <label htmlFor="attendees" className="label">
            Attendees
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              id="attendees"
              type="number"
              min={1}
              value={attendees}
              onChange={(e) => onAttendeesChange(e.target.value)}
              className="field pl-9 pr-3 tabular"
            />
          </div>
        </div>

        <fieldset>
          <legend className="label">Required equipment</legend>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_OPTIONS.map((item) => {
              const on = equipment.includes(item);
              return (
                <label
                  key={item}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium capitalize transition-colors duration-150 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-door/20 ${
                    on
                      ? 'border-door bg-door text-white'
                      : 'border-line bg-white text-ink-soft hover:border-ink-faint/60 hover:text-ink'
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => onToggleEquipment(item)} />
                  {on && <Check aria-hidden className="h-3.5 w-3.5 animate-pop" strokeWidth={3} />}
                  {item}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {rooms.length === 0 ? (
        <div role="status" className="flex animate-reveal items-start gap-3 rounded-lg bg-slot-tint px-4 py-3.5">
          <SearchX className="mt-0.5 h-5 w-5 shrink-0 text-[#9A6B00]" />
          <div>
            <p className="text-sm font-semibold text-ink">No rooms match your requirements</p>
            <p className="mt-0.5 text-sm text-ink-soft">Try fewer attendees or less equipment.</p>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="room" className="label">
            Room ({rooms.length} matching)
          </label>
          <div className="relative">
            <select
              id="room"
              value={selectedId ?? ''}
              onChange={(e) => onSelect(e.target.value)}
              className="field cursor-pointer appearance-none pl-3 pr-10"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.capacity} seats{r.blocked ? ' — Blocked' : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          </div>
        </div>
      )}
    </div>
  );
}
