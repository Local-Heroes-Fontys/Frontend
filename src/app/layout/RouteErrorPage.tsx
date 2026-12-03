import { Link, useRouteError } from 'react-router';

import { paths } from '../paths';

/**
 * Shown when a page crashes. A common cause while testing is the browser's automatic translation:
 * it replaces the text React manages, and React then fails to update the page.
 */
export function RouteErrorPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : String(error);
  const translated = message.includes('removeChild') || message.includes('insertBefore');

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-2xl font-bold">Er ging iets mis</h1>
      {translated ? (
        <p className="mb-4">
          Waarschijnlijk vertaalt je browser deze pagina automatisch. Zet de vertaling uit voor deze
          site en laad de pagina opnieuw.
        </p>
      ) : (
        <p className="mb-4">
          Laad de pagina opnieuw. Blijft het gebeuren, probeer het dan later nog eens.
        </p>
      )}
      <p className="mb-6 flex gap-4">
        <button
          type="button"
          className="rounded-md border border-gray-900 bg-gray-900 px-4 py-2 text-white"
          onClick={() => window.location.reload()}
        >
          Pagina opnieuw laden
        </button>
        <Link to={paths.home} className="self-center underline">
          Naar de startpagina
        </Link>
      </p>
      <details className="text-sm text-gray-600">
        <summary>Technische details</summary>
        <pre className="mt-2 whitespace-pre-wrap">{message}</pre>
      </details>
    </main>
  );
}
