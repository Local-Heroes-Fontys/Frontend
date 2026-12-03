import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import About from '../../../components/About';
import CallToAction from '../../../components/CallToAction';
import Financial from '../../../components/Financial';
import Hero from '../../../components/Hero';
import Sports from '../../../components/Sports';
import Steps from '../../../components/Steps';

/**
 * BPMN process 1, the start: "Explore activities" or "Jeugdfonds info". The two plain links are
 * the working flow; the landing sections below are the design team's (their links are not wired
 * yet).
 */
// The two big start buttons from the BPMN. Structure only; the design team styles them.
const START_BUTTON =
  'block rounded border-2 border-gray-800 bg-white p-6 text-xl font-semibold no-underline hover:bg-gray-100';

export function HomePage() {
  return (
    <>
      <section>
        <h1>Local Heroes</h1>
        <p>Sport ontdekken. Kosten bekijken. Hulp vinden. Ontdekken kan zonder account.</p>
        <div className="my-6 grid gap-4 sm:grid-cols-2">
          <Link to={paths.activities} className={START_BUTTON}>
            Activiteiten ontdekken
            <span className="block text-sm font-normal">Sporten en clubs bij jou in de buurt</span>
          </Link>
          <Link to={paths.jeugdfonds} className={START_BUTTON}>
            Jeugdfonds informatie
            <span className="block text-sm font-normal">Hulp als de kosten een probleem zijn</span>
          </Link>
        </div>
      </section>
      {/* `.landing` keeps the skeleton layout off the design team's sections. */}
      <div className="landing -mx-4">
        <Hero />
        <About />
        <Steps />
        <Financial />
        <Sports />
        <CallToAction />
      </div>
    </>
  );
}
