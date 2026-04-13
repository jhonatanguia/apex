import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './components/pages/HomePage';
import { JournalPage } from './components/pages/JournalPage';
import { FitnessPage } from './components/pages/FitnessPage';
import { WorkoutsPage } from './components/pages/WorkoutsPage';
import { TrainingPage } from './components/pages/TrainingPage';

function AppContent() {
  const { currentPage, theme } = useApp();

  const pages: Record<string, React.ReactElement> = {
    home: <HomePage />,
    journal: <JournalPage />,
    fitness: <FitnessPage />,
    workouts: <WorkoutsPage />,
    training: <TrainingPage />,
  };

  return (
    <div className={`${theme} min-h-dvh bg-bg flex flex-col`}>
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 pt-4 pb-28 overflow-y-auto">
        <div className="animate-fade-in" key={currentPage}>
          {pages[currentPage]}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
