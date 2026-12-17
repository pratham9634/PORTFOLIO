import {useElasticEdges} from './hooks/useElasticEdges';
import {DeskIntro} from './components/DeskIntro';
import { useDaylight } from './hooks/useDaylight';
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
import { Story } from './components/Story';

export const App: React.FC = () => {
  // Initialize Lenis smooth scroll engine
  useSmoothScroll();
  useDaylight();
  useElasticEdges();

  return (
    <>
    <main className="relative min-h-screen w-full select-none bg-[#fafaf9] overflow-x-clip">
      <Navbar />

      {/* Main Hero Section */}
      <Hero />

      {/* Sketchbook Journal Themed About Section */}
      <About />

      {/* Engineering toolbox */}
      <Skills />

      {/* Project archive */}
      <Story scene="bind" />
      <Project />

      {/* Schooling & Internship Timeline in Sketch Style */}
      <Story scene="takeoff" />
      <Timeline />

      {/* Achievements, Coding Stats & Certifications Sticky Notes Pinboard */}
      <Story scene="land" />
      <Achievements />

      {/* Contact Section */}
      <Contact />

      {/* Footer Section with Crowd Canvas & Animated Text Reveal */}
      <div className="story story-send" aria-hidden="true"/>
      <Footer />
    </main>
    <DeskIntro/>
    </>
  );
};

export default App;

