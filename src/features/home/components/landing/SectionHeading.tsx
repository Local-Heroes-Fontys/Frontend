interface Props {
  /** The `id` the section's `aria-labelledby` points to. */
  id: string;
  /** The small numbered label above the heading, e.g. "02 — Hoe werkt het?". */
  label: string;
  title: string;
  /** `light`: white text on the dark sections (financial help, closing call to action). */
  tone?: 'brand' | 'light';
  /** The short orange line under the heading. */
  underline?: boolean;
}

/** Label + heading at the top of each home page section (brand guide: Bold, 43–48 px). */
export function SectionHeading({ id, label, title, tone = 'brand', underline = false }: Props) {
  const color = tone === 'brand' ? 'text-brand' : 'text-white';
  return (
    <div>
      <p className={`mb-4 text-[13px] font-semibold tracking-wide uppercase ${color}`}>{label}</p>
      <h2
        id={id}
        className={`text-[clamp(2.25rem,4.5vw,3rem)] leading-[1.05] font-bold tracking-[-0.02em] ${color}`}
      >
        {title}
      </h2>
      {underline && (
        <span aria-hidden="true" className="mt-8 block h-1.5 w-[100px] rounded-full bg-accent" />
      )}
    </div>
  );
}
