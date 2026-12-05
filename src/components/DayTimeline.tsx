import { minutesToHHMM } from '@/domain/time';
import type { Booking } from '@/types';

const DAY_START = 8 * 60; // 08:00
const DAY_END = 22 * 60; // 22:00
const SPAN = DAY_END - DAY_START;
const HOURS = [8, 10, 12, 14, 16, 18, 20, 22];

interface DayTimelineProps {
  bookings: Booking[];
  /** The slot typed in the form, or null when it is not a valid interval yet. */
  requested: Booking | null;
  blocked: boolean;
}

/** Position of a minute value on the 08:00–22:00 strip, clamped to the strip, in percent. */
const pct = (min: number) => (Math.min(Math.max(min, DAY_START), DAY_END) - DAY_START) / SPAN * 100;

/**
 * Display-only view of the room's day. The verdict (Available / Unavailable) still comes
 * from checkAvailability; the colour here only previews where the requested slot lands.
 */
export default function DayTimeline({ bookings, requested, blocked }: DayTimelineProps) {
  const clashes = requested
    ? bookings.some((b) => requested.start < b.end && b.start < requested.end)
    : false;
  const visible = requested && requested.end > DAY_START && requested.start < DAY_END;

  return (
    <figure aria-label="Day timeline from 08:00 to 22:00" className="select-none">
      <div className={`relative h-14 overflow-hidden rounded-lg border border-line ${blocked ? 'bg-[repeating-linear-gradient(135deg,#F3F5F8_0_8px,#E8ECF1_8px_16px)]' : 'bg-[#F7F9FB]'}`}>
        {HOURS.slice(1, -1).map((h) => (
          <span
            key={h}
            aria-hidden
            className="absolute inset-y-0 w-px bg-line"
            style={{ left: `${pct(h * 60)}%` }}
          />
        ))}

        {bookings.map((b) => (
          <span
            key={`${b.start}-${b.end}`}
            title={`Booked ${minutesToHHMM(b.start)}–${minutesToHHMM(b.end)}`}
            className="absolute inset-y-2 rounded-md bg-ink/80"
            style={{ left: `${pct(b.start)}%`, width: `${pct(b.end) - pct(b.start)}%` }}
          />
        ))}

        {visible && requested && (
          <span
            aria-hidden
            className={`absolute inset-y-1 rounded-md border-2 transition-[left,width,background-color,border-color] duration-300 ease-out ${
              clashes || blocked ? 'z-10 border-clash bg-clash/75' : 'border-slot bg-slot/35'
            }`}
            style={{ left: `${pct(requested.start)}%`, width: `${Math.max(pct(requested.end) - pct(requested.start), 0.8)}%` }}
          />
        )}
      </div>

      <div className="relative mt-1.5 h-4 text-[11px] text-ink-faint tabular">
        {HOURS.map((h, i) => (
          <span
            key={h}
            className={`absolute ${[10, 14, 18, 20].includes(h) ? 'hidden sm:inline' : ''} ${i === 0 ? '' : i === HOURS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${pct(h * 60)}%` }}
          >
            {String(h).padStart(2, '0')}:00
          </span>
        ))}
      </div>

      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-sm bg-ink/80" /> Booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-sm border-2 border-slot bg-slot/35" /> Your time
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-sm border-2 border-clash bg-clash/75" /> Conflict
        </span>
      </figcaption>
    </figure>
  );
}
