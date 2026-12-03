import { isApiError, NetworkError } from '../api/ApiError';
import { API_BASE_URL, IS_DEVELOPMENT } from '../config/env';

interface Props {
  error: unknown;
}

/** Shows any error: the API's message, plus the invalid fields of a 400. Nothing when no error. */
export function ErrorMessage({ error }: Props) {
  if (!error) return null;
  if (error instanceof NetworkError) {
    return (
      <p role="alert">
        De server is niet bereikbaar. Controleer je internetverbinding of probeer het later opnieuw.
        {IS_DEVELOPMENT &&
          ` (Ontwikkeling: draait de Backend? De app zoekt hem op ${API_BASE_URL}.)`}
      </p>
    );
  }
  if (!isApiError(error)) {
    return <p role="alert">Er ging iets mis. Probeer het opnieuw.</p>;
  }
  return (
    <div role="alert">
      <p>
        Fout ({error.status}): {error.message}
      </p>
      {error.details.length > 0 && (
        <ul>
          {error.details.map((issue) => (
            <li key={`${issue.field}-${issue.message}`}>
              {issue.field}: {issue.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
