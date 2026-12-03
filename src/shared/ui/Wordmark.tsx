interface Props {
  /** `header`: blue on white, 29 px. `footer`: white on deep navy, 41 px. */
  variant: 'header' | 'footer';
}

const VARIANTS = {
  header: 'text-[29px] text-brand',
  footer: 'text-[41px] text-white',
};

/**
 * The Local Heroes wordmark from the brand guide: Outfit Black, two stacked lowercase lines, with
 * the orange line under "heroes". The line is sized in `em`, so it keeps the same proportions at
 * every size.
 */
export function Wordmark({ variant }: Props) {
  return (
    <span className={`block leading-[0.9] font-black tracking-tight ${VARIANTS[variant]}`}>
      local
      <br />
      heroes.
      <span
        aria-hidden="true"
        className="mt-[0.2em] block h-[0.1em] w-[1.7em] rounded-full bg-accent"
      />
    </span>
  );
}
