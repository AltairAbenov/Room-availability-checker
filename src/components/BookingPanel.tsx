import { CheckCircle2, XCircle } from 'lucide-react';
import { DAY_MINUTES, minutesToHHMM } from '@/domain/time';
import type { AvailabilityResult } from '@/types';

interface BookingPanelProps {
  now: string;
  start: string;
  end: string;
  onNowChange: (v: string) => void;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onCheck: () => void;
  /** Result of the last check, or null when nothing has been checked for the current input. */
  result: AvailabilityResult | null;
  /** True when no room is selected (empty filter result). */
  disabled?: boolean;
}

/** Time inputs, the check button and the Available / Unavailable result. */
export default function BookingPanel({
  now,
  start,
  end,
  onNowChange,
  onStartChange,
  onEndChange,
  onCheck,
  result,
  disabled = false,
}: BookingPanelProps) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <TimeField label="Current time" value={now} onChange={onNowChange} />
        <TimeField label="Start time" value={start} onChange={onStartChange} />
        <TimeField label="End time" value={end} onChange={onEndChange} />
      </div>

      <p className="mt-3 text-xs text-ink-faint">All values are minutes since midnight (0–{DAY_MINUTES}).</p>

      <button
        onClick={onCheck}
        disabled={disabled}
        className="mt-6 w-full rounded-lg bg-door px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-door-dark active:scale-[0.985] disabled:cursor-not-allowed disabled:bg-ink-faint/50"
      >
        Check availability
      </button>

      {/* key: a new check replays the entrance, so a repeated answer is still noticed. */}
      {result && (
        <div
          key={`${result.available}-${result.reason}`}
          role="status"
          className={`mt-5 animate-reveal rounded-lg px-4 py-3.5 ${result.available ? 'bg-door-tint' : 'bg-clash-tint'}`}
        >
          <div className="flex items-start gap-3">
            {result.available ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-door" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-clash" />
            )}
            <div>
              <p className={`text-sm font-semibold ${result.available ? 'text-door-dark' : 'text-clash'}`}>
                {result.available ? 'Available' : 'Unavailable'}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{result.reason}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface TimeFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

function TimeField({ label, value, onChange }: TimeFieldProps) {
  const id = `time-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div>
      <label htmlFor={id} className="label whitespace-nowrap text-[13px] sm:text-sm">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        max={DAY_MINUTES}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`0–${DAY_MINUTES}`}
        className="field px-3 tabular"
      />
      <p className="mt-1.5 text-sm font-medium text-ink-faint tabular">
        {value === '' ? 'Empty' : minutesToHHMM(Number(value))}
      </p>
    </div>
  );
}
