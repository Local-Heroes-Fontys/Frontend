import { isApiError } from '../api/ApiError';

interface Props {
  error: unknown;
}

/** Shows any error: the API's message, plus the invalid fields of a 400. Nothing when no error. */
export function ErrorMessage({ error }: Props) {
  if (!error) return null;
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
