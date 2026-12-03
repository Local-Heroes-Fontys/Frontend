// The only place that reads Vite's environment variables, so the rest of the code never touches
// import.meta.env directly.

interface ImportMetaEnvVariables {
  readonly VITE_API_BASE_URL?: string;
}

const variables = import.meta.env as ImportMetaEnvVariables;

/**
 * Where the Backend API lives. Defaults to `/api`: in development Vite forwards it to the Backend
 * (see `server.proxy` in vite.config.ts), so the browser never needs CORS.
 */
export const API_BASE_URL = variables.VITE_API_BASE_URL ?? '/api';
