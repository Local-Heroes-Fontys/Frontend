import { Panel } from '../../../shared/ui/Panel';

/**
 * Next to the representative's fields (new club, extra representative): the app sends no email,
 * so the administrator passes the login on themselves.
 */
export function TemporaryPasswordInfo() {
  return (
    <Panel as="aside" tone="outline">
      <h2>Het tijdelijke wachtwoord</h2>
      <p>
        De vertegenwoordiger krijgt geen e-mail van ons. Geef het e-mailadres en het tijdelijke
        wachtwoord zelf door.
      </p>
      <p>Bij de eerste keer inloggen kiest de vertegenwoordiger een eigen wachtwoord.</p>
    </Panel>
  );
}
