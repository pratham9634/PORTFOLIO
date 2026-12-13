import React from 'react';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Skills } from './components/Skills';
import { About } from './components/About';
import { Footer } from './components/Footer';
import Contact from './components/Contact';
import Project from './components/Project';
import { Timeline } from './components/Timeline';
import { Achievements } from './components/Achievements';

import './flow.css';

export const App: React.FC = () => {
  // Initialize Lenis smooth scroll engine
  useSmoothScroll();

  return (
    <main className="relative min-h-screen w-full select-none bg-[#fafaf9] overflow-x-clip">
      <Navbar />

      {/* Main Hero Section */}
      <Hero />

      {/* Sketchbook Journal Themed About Section */}
      <About />

      {/* Engineering toolbox */}
      <Skills />

      {/* Project archive */}
      <Project />

      {/* Schooling & Internship Timeline in Sketch Style */}
      <Timeline />

      {/* Achievements, Coding Stats & Certifications Sticky Notes Pinboard */}
      <Achievements />

      {/* Contact Section */}
      <Contact />

      {/* Footer Section with Crowd Canvas & Animated Text Reveal */}
      <Footer />
    </main>
  );
};

export default App;

