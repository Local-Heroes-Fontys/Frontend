interface Props {
  /** The current step, from 1. */
  value: number;
  max: number;
  label: string;
}

/** How far the user is in a series of steps, e.g. the questions of the Jeugdfonds check. */
export function ProgressBar({ value, max, label }: Props) {
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-white"
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}
