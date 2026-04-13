import { useApp } from '../../context/AppContext';
import { Page } from '../../types';
import { Home, BookOpen, Activity, Dumbbell, BarChart3 } from 'lucide-react';

const NAV_ITEMS: { page: Page; icon: typeof Home; label: string }[] = [
  { page: 'home', icon: Home, label: 'Home' },
  { page: 'journal', icon: BookOpen, label: 'Journal' },
  { page: 'fitness', icon: Activity, label: 'Fitness' },
  { page: 'workouts', icon: Dumbbell, label: 'Workouts' },
  { page: 'training', icon: BarChart3, label: 'Training' },
];

export function Footer() {
  const { currentPage, setCurrentPage } = useApp();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-lg mx-auto">
        <div className="bg-surface-nav backdrop-blur-xl border-t border-white/10 px-2 pt-2 pb-safe">
          <div className="flex items-center justify-around">
            {NAV_ITEMS.map(({ page, icon: Icon, label }) => {
              const isActive = currentPage === page;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className="flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-all duration-200 min-w-0 flex-1"
                >
                  <div className={`relative p-1.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-[#007BFF] shadow-lg shadow-blue-500/40'
                      : 'hover:bg-white/10'
                  }`}>
                    <Icon size={18} className={isActive ? 'text-white' : 'text-text-muted'} />
                    {isActive && (
                      <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white" />
                    )}
                  </div>
                  <span className={`text-[10px] font-semibold truncate transition-colors ${
                    isActive ? 'text-[#007BFF]' : 'text-text-muted'
                  }`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
