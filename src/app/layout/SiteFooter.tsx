import { Link } from 'react-router';

import type { Account } from '../../features/auth/types';
import { useAuth } from '../../features/auth/useAuth';
import { Wordmark } from '../../shared/ui/Wordmark';
import { paths } from '../paths';

// Read once when the app loads (calling Date during render is impure, oxlint warns).
const CURRENT_YEAR = new Date().getFullYear();

interface FooterColumn {
  title: string;
  links: { to: string; label: string }[];
}

/**
 * Only pages that exist, and only pages this account may open. The design also has
 * "Sportverenigingen", "Veelgestelde vragen", "Over Local Heroes", "Contact", "Privacyverklaring"
 * and "Toegankelijkheid": add them here when those pages are built.
 */
function footerColumns(account: Account | null): FooterColumn[] {
  // The Jeugdfonds questionnaire is for parents; a visitor sees it so they know it exists.
  const mayDoQuestionnaire = !account || account.role === 'parent';
  const columns: FooterColumn[] = [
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
        ...(mayDoQuestionnaire
          ? [{ to: paths.questionnaire, label: 'Vragenlijst Jeugdfonds' }]
          : []),
      ],
    },
  ];
  // A logged-in account finds "Wachtwoord" and "Uitloggen" in the header.
  if (!account) {
    columns.push({
      title: 'Account',
      links: [
        { to: paths.signup, label: 'Gratis account maken' },
        { to: paths.login, label: 'Inloggen' },
      ],
    });
  }
  return columns;
}

/**
 * The deep navy footer from the homepage design, on every page.
 * `landing` keeps the temporary skeleton styles (skeleton.css) off the footer.
 */
export function SiteFooter() {
  const { account } = useAuth();
  const columns = footerColumns(account);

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

          <div
            className={`grid grid-cols-2 gap-8 sm:gap-14 ${columns.length === 3 ? 'sm:grid-cols-3' : ''}`}
          >
            {columns.map((column) => (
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
          © {CURRENT_YEAR} Local Heroes
        </p>
      </div>
    </footer>
  );
}
