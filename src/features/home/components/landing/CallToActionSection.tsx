import { paths } from '../../../../app/paths';
import { ArrowLink } from '../../../../shared/ui/ArrowLink';
import { useAuth } from '../../../auth/useAuth';

/**
 * The closing call to action for a visitor: the free account, the one thing a visitor can't do yet.
 * Someone who is logged in doesn't get it: the sports section above already ends with the link to
 * all activities, and a second one right below it would only repeat it.
 */
export function CallToActionSection() {
  const { account } = useAuth();
  if (account) return null;
  return (
    <section aria-labelledby="afsluiting-titel" className="bg-brand text-white">
      <div className="page-container grid items-end gap-10 py-14 lg:grid-cols-[1fr_auto] lg:py-12">
        <div>
          <p className="mb-4 text-label font-semibold tracking-wide uppercase">Aan de slag</p>
          <h2
            id="afsluiting-titel"
            className="max-w-[15ch] text-[clamp(2.5rem,5vw,3.875rem)] leading-[1.02] font-bold tracking-[-0.02em]"
          >
            De volgende sportheld begint hier.
          </h2>
          <p className="mt-8 max-w-[44rem] text-lg leading-relaxed md:text-xl">
            Met een gratis account zie je alle activiteiten en laat je een club weten dat je kind
            wil meedoen.
          </p>
          <span aria-hidden="true" className="mt-6 block h-1.5 w-[110px] rounded-full bg-accent" />
        </div>
        <div className="lg:pb-6">
          <ArrowLink to={paths.signup}>Maak een gratis account</ArrowLink>
        </div>
      </div>
    </section>
  );
}
