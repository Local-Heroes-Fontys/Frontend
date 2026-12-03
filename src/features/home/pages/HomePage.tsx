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
export function HomePage() {
  return (
    <>
      <section>
        <h1>Local Heroes</h1>
        <ul>
          <li>
            <Link to={paths.activities}>Activiteiten ontdekken</Link>
          </li>
          <li>
            <Link to={paths.jeugdfonds}>Jeugdfonds informatie</Link>
          </li>
        </ul>
      </section>
      <Hero />
      <About />
      <Steps />
      <Financial />
      <Sports />
      <CallToAction />
    </>
  );
}
