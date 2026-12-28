import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { LanceChat } from './components/LanceChat';
import { ReferrerBanner } from './components/ReferrerBanner';
import { initAnalytics } from './lib/analytics';
import { SiteFooter } from './layouts/SiteFooter';
import { SiteHeader } from './layouts/SiteHeader';
import { AboutSection } from './sections/AboutSection';
import { ContactSection } from './sections/ContactSection';
import { EducationSection } from './sections/EducationSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { HeroSection } from './sections/HeroSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { SkillsSection } from './sections/SkillsSection';

export default function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
        <EducationSection />
        <ContactSection />
      </main>

      <SiteFooter />
      <ReferrerBanner />
      <LanceChat />
    </MotionConfig>
  );
}
