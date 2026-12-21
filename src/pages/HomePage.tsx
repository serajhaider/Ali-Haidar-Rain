import React, { useEffect } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { QuickStats } from '../components/home/QuickStats';
import { AboutPreview } from '../components/home/AboutPreview';
import { ExperiencePreview } from '../components/home/ExperiencePreview';
import { ArticlePreview } from '../components/home/ArticlePreview';
import { AppointmentCTA } from '../components/home/AppointmentCTA';
import { DOCTOR_INFO } from '../lib/constants';

export const HomePage: React.FC = () => {
  useEffect(() => {
    document.title = `${DOCTOR_INFO.name} | MBBS Doctor in Nepal | Portfolio & Appointments`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <main>
      <HeroSection />
      <QuickStats />
      <AboutPreview />
      <ExperiencePreview />
      <ArticlePreview />
      <AppointmentCTA />
    </main>
  );
};

