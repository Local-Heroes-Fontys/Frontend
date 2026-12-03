// The only place that reads Vite's environment variables, so the rest of the code never touches
// import.meta.env directly.

interface ImportMetaEnvVariables {
  readonly VITE_API_BASE_URL?: string;
}

const variables = import.meta.env as ImportMetaEnvVariables;

/**
 * The Backend's address, e.g. `http://localhost:3000`; the API is under its `/api`. Leave it unset
 * to use the same origin: in development Vite forwards `/api` to the Backend (see `server.proxy`
 * in vite.config.ts), so the browser never needs CORS. A trailing slash is ignored.
 */
const BACKEND_URL = (variables.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export const API_BASE_URL = `${BACKEND_URL}/api`;

/** True in `npm run dev`: error messages then add a hint for developers. */
export const IS_DEVELOPMENT = import.meta.env.DEV;
