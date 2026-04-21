import { Search, Menu, User, LogOut, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';

interface NavbarProps {
  onViewChange: (view: any) => void;
  activeView: string;
  user: FirebaseUser | null;
  onLogin: () => void;
  onLogout: () => void;
}

export function Navbar({ onViewChange, activeView, user, onLogin, onLogout }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const isAdmin = user?.email === 'ishimwevarente@gmail.com';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'translated', label: 'Translated' },
    { id: 'untranslated', label: 'Untranslated' },
  ];

  return (
    <nav className={cn(
      "fixed top-12 left-0 right-0 z-[60] transition-all duration-300 px-4 md:px-10 h-[72px] flex items-center justify-between",
      isScrolled || activeView !== 'home' ? "bg-[#08090a]/95 backdrop-blur-md border-b border-white/5 shadow-2xl" : "surface-gradient"
    )}>
      <div className="flex items-center gap-10">
        <button 
          onClick={() => onViewChange('home')}
          className="flex items-center gap-2 group"
        >
           <span className="text-2xl font-extrabold tracking-tighter text-[#e50914] uppercase group-hover:scale-105 transition-transform">
             MOVIE<span className="text-white">TIME</span>
           </span>
        </button>

        <div className="hidden md:flex items-center gap-6 text-[13px] font-bold uppercase tracking-wider">
          {navItems.map(item => (
            <button 
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "transition-all relative py-1",
                activeView === item.id ? "text-white" : "text-[#9ca3af] hover:text-white"
              )}
            >
              {item.label}
              {activeView === item.id && (
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#e50914]" />
              )}
            </button>
          ))}
          {isAdmin && (
            <button 
              onClick={() => onViewChange('admin')}
              className={cn(
                "transition-all flex items-center gap-1.5",
                activeView === 'admin' ? "text-[#e50914]" : "text-[#9ca3af] hover:text-[#e50914]"
              )}
            >
              <Settings className="w-4 h-4" />
              Admin
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-white/5 border border-white/5 rounded-full px-4 py-1.5 focus-within:ring-1 ring-[#e50914]/50 transition-all">
          <Search className="w-4 h-4 text-[#9ca3af] mr-2" />
          <input 
            type="text" 
            placeholder="Search movies..." 
            className="bg-transparent text-[12px] border-none focus:outline-none focus:ring-0 text-[#9ca3af] w-40 font-bold uppercase tracking-wider" 
          />
        </div>
        
        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[11px] font-bold text-white line-clamp-1">{user.displayName || 'User'}</span>
              <span className="text-[9px] font-bold text-[#e50914] uppercase tracking-widest">{isAdmin ? 'Admin' : 'Member'}</span>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all text-[#9ca3af] hover:text-white group"
            >
              <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        ) : (
          <button 
            onClick={onLogin}
            className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white px-5 py-2 rounded-lg text-[12px] font-bold uppercase tracking-widest transition-all"
          >
            <User className="w-4 h-4" />
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
