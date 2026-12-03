interface Props {
  /** `header`: blue on white. `footer`: white on deep navy, with the orange line under it. */
  variant: 'header' | 'footer';
}

/** The Local Heroes wordmark from the brand guide: Outfit Black, two stacked lowercase lines. */
export function Wordmark({ variant }: Props) {
  if (variant === 'header') {
    return (
      <span className="block text-[29px] leading-[0.9] font-black tracking-tight text-brand">
        local
        <br />
        heroes.
      </span>
    );
  }
  return (
    <span className="block text-[41px] leading-[0.9] font-black tracking-tight text-white">
      local
      <br />
      heroes.
      <span aria-hidden="true" className="mt-2 block h-1 w-[70px] rounded-full bg-accent" />
    </span>
  );
}
