import { useApp } from '../../context/AppContext';
import { Sun, Moon, Bell } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  home: 'APEX FLOW',
  journal: 'Health Journal',
  fitness: 'Fitness Analytics',
  workouts: 'Workouts',
  training: 'Training & Profile',
};

export function Header() {
  const { currentPage, theme, toggleTheme } = useApp();
  const isHome = currentPage === 'home';

  return (
    <header className="sticky top-0 z-30 bg-bg/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          {/* Logo */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#007BFF] to-[#2C3E50] flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 2L4 18h2.5l1.5-4h4l1.5 4H16L10 2zm-1 10l1-3 1 3H9z" fill="white" />
              <path d="M10 2C10 2 14 8 16 10" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <span className="text-white font-black text-base tracking-tight">
              {isHome ? (
                <>APEX <span className="text-[#007BFF]">FLOW</span></>
              ) : (
                <span className="text-text-primary text-sm font-bold">{PAGE_TITLES[currentPage]}</span>
              )}
            </span>
            {isHome && <div className="text-[9px] text-text-muted -mt-0.5 tracking-wider">ACHIEVE YOUR PEAK</div>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all"
          >
            {theme === 'dark' ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} className="text-blue-400" />}
          </button>
          <button className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all relative">
            <Bell size={14} className="text-text-muted" />
            <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#007BFF]" />
          </button>
        </div>
      </div>
    </header>
  );
}
