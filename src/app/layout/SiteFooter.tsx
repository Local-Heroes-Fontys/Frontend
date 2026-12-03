import { Link } from 'react-router';

import { Wordmark } from '../../shared/ui/Wordmark';
import { paths } from '../paths';

// Only pages that exist. The design also has "Sportverenigingen", "Veelgestelde vragen",
// "Over Local Heroes", "Contact", "Privacyverklaring" and "Toegankelijkheid": add them here when
// those pages are built, so the footer never links to nothing.
const COLUMNS = [
  {
    title: 'Ontdekken',
    links: [
      { to: paths.activities, label: 'Sportactiviteiten' },
      { to: paths.howItWorks, label: 'Hoe werkt het?' },
    ],
  },
  {
    title: 'Ondersteuning',
    links: [
      { to: paths.jeugdfonds, label: 'Financiële hulp' },
      { to: paths.questionnaire, label: 'Vragenlijst Jeugdfonds' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: paths.signup, label: 'Gratis account maken' },
      { to: paths.login, label: 'Inloggen' },
    ],
  },
];

/**
 * The deep navy footer from the homepage design, on every page.
 * `landing` keeps the temporary skeleton styles (skeleton.css) off the footer.
 */
export function SiteFooter() {
  return (
    <footer className="landing bg-brand-dark text-white">
      <div className="mx-auto max-w-[1440px] px-4 pt-12 pb-8 sm:px-6 lg:px-16 lg:pt-14">
        <div className="grid gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <Link
              to={paths.home}
              aria-label="Local Heroes, naar de homepage"
              className="inline-block rounded focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <Wordmark variant="footer" />
            </Link>
            <p className="mt-3 text-base">Een sport voor ieder kind.</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-14">
            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="mb-4 text-base font-semibold">{column.title}</h2>
                <ul className="flex flex-col gap-1">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-8 items-center rounded text-[15px] text-white/90 hover:text-white hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="mt-12 border-t border-white/15 pt-6 text-xs text-muted">
          © 2026 Local Heroes
        </p>
      </div>
    </footer>
  );
}
