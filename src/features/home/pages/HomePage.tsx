import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { AboutSection } from '../components/landing/AboutSection';
import { CallToActionSection } from '../components/landing/CallToActionSection';
import { FinancialSection } from '../components/landing/FinancialSection';
import { HeroSection } from '../components/landing/HeroSection';
import { SportsSection } from '../components/landing/SportsSection';
import { StepsSection } from '../components/landing/StepsSection';

/**
 * BPMN process 1, the start: "Explore activities" or "Jeugdfonds info" (both in the hero), with
 * the sections from the homepage design below it. `landing` keeps the temporary skeleton styles
 * (skeleton.css) off the home page.
 */
export function HomePage() {
  const { hash, key } = useLocation();

  // React Router doesn't scroll to "#hoe-werkt-het" on its own, so the header and footer links
  // to a section would only open the top of the page. `key` changes on every click, also when the
  // hash stays the same, so a second click on "Hoe werkt het?" scrolls again.
  useEffect(() => {
    if (!hash) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [hash, key]);

  return (
    <div className="landing">
      <HeroSection />
      <AboutSection />
      <StepsSection />
      <FinancialSection />
      <SportsSection />
      <CallToActionSection />
    </div>
  );
}
