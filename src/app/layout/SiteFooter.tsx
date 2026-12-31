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
  // The check is for parents: a visitor would only get "make an account first" there, so a
  // visitor reaches it through "Financiële hulp", which explains it first.
  const mayDoQuestionnaire = account?.role === 'parent';
  const columns: FooterColumn[] = [
    {
      title: 'Voor ouders',
      links: [
        { to: paths.activities, label: 'Activiteiten' },
        { to: paths.howItWorks, label: 'Hoe werkt het?' },
      ],
    },
    {
      title: 'Hulp bij de kosten',
      links: [
        { to: paths.jeugdfonds, label: 'Financiële hulp' },
        ...(mayDoQuestionnaire ? [{ to: paths.questionnaire, label: 'Jeugdfonds-check' }] : []),
      ],
    },
  ];
  // A logged-in account finds "Wachtwoord" and "Uitloggen" in the header.
  if (!account) {
    columns.push({
      title: 'Account',
      links: [
        { to: paths.signup, label: 'Maak een gratis account' },
        { to: paths.login, label: 'Inloggen' },
      ],
    });
  }
  return columns;
}

/**
 * The deep navy footer from the homepage design, on every page.
 * `landing` keeps the temporary skeleton styles (skeleton.css) off the footer; `print:hidden` keeps
 * it off a printed statistics report.
 */
export function SiteFooter() {
  const { account } = useAuth();
  const columns = footerColumns(account);

  return (
    <footer className="landing bg-brand-dark text-white print:hidden">
      <div className="page-container pt-12 pb-8 lg:pt-14">
        <div className="grid gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <Link
              to={paths.home}
              aria-label="Local Heroes, naar de homepage"
              className="inline-block rounded focus-ring"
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
                        className="inline-flex min-h-8 items-center rounded text-link text-white/90 hover:text-white hover:underline focus-ring"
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
