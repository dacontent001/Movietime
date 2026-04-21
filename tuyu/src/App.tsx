import { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MovieRow } from './components/MovieRow';
import { MovieCard } from './components/MovieCard';
import { GenreFilter } from './components/GenreFilter';
import { AdminDashboard } from './components/AdminDashboard';
import { movieService } from './services/movieService';
import { Genre, Movie } from './types';
import { auth, signInWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ScrollText, Tv, Film, Star, TrendingUp, Clock, Grid, Facebook, Twitter, Instagram, Youtube, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

type ViewType = 'home' | 'translated' | 'untranslated' | 'admin';

export default function App() {
  const [activeGenre, setActiveGenre] = useState<Genre | undefined>(undefined);
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [user, setUser] = useState<User | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.email === 'ishimwevarente@gmail.com';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const all = await movieService.getAllMovies();
      setMovies(all);
    } catch (error) {
      console.error('Error loading movies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, [activeView]);

  const featuredMovies = useMemo(() => movies.filter(m => m.isPopular).slice(0, 5), [movies]);
  const newReleases = useMemo(() => movies.filter(m => m.isNew), [movies]);
  const popularMovies = useMemo(() => movies.filter(m => m.isPopular), [movies]);
  const translatedMovies = useMemo(() => movies.filter(m => m.isTranslated), [movies]);
  const untranslatedMovies = useMemo(() => movies.filter(m => !m.isTranslated), [movies]);
  
  const filteredByGenre = useMemo(() => {
    if (!activeGenre) return [];
    return movies.filter(m => m.genres.includes(activeGenre));
  }, [movies, activeGenre]);

  const handleViewChange = (view: ViewType) => {
    setActiveView(view);
    setActiveGenre(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen font-sans selection:bg-[#e50914]/30 selection:text-white pb-20 overflow-x-hidden bg-[#08090a]">
      {/* Top Advertisement Bar */}
      <div className="w-full h-12 bg-[#1e2126] border-b border-white/5 flex items-center justify-center relative z-[70] px-4 overflow-hidden">
        <div className="flex items-center gap-4 text-[11px] font-bold tracking-widest text-[#9ca3af] uppercase animate-pulse">
          <span className="bg-[#e50914] text-white px-2 py-0.5 rounded text-[9px]">Sponsored</span>
          <span>Experience the Theater at Home — Get your Movie Time Premium today!</span>
        </div>
      </div>

      <Navbar 
        activeView={activeView} 
        onViewChange={handleViewChange} 
        user={user}
        onLogin={signInWithGoogle}
        onLogout={logout}
      />

      <main>
        {activeView === 'admin' ? (
          isAdmin ? (
            <div className="pt-[140px] min-h-[70vh]">
              <AdminDashboard />
            </div>
          ) : (
            <div className="pt-[140px] flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
               <ShieldAlert className="w-16 h-16 text-[#e50914] mb-6" />
               <h2 className="text-3xl font-extrabold uppercase tracking-tighter mb-4">Access Denied</h2>
               <p className="text-[#9ca3af] max-w-md font-medium">You must be logged in as an administrator to view this page. If you are the owner, please sign in with your admin account.</p>
               <button 
                  onClick={() => setActiveView('home')}
                  className="mt-8 px-10 py-3 bg-white/5 border border-white/10 rounded-lg font-bold uppercase text-[12px] hover:bg-white/10 transition-all"
                >
                  Return to Home
                </button>
            </div>
          )
        ) : (
          <>
            {activeView === 'home' && !activeGenre && <Hero movies={featuredMovies} />}

            <section id="content" className={cn(
              "relative z-20 pb-20",
              activeView === 'home' && !activeGenre ? "-mt-20 md:-mt-32" : "pt-32"
            )}>
              {activeView === 'home' && (
                <GenreFilter activeGenre={activeGenre} onGenreSelect={setActiveGenre} />
              )}

              <AnimatePresence mode="wait">
                {activeGenre ? (
                  <motion.div
                    key="genre-view"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="px-4 md:px-12"
                  >
                    <div className="flex items-center gap-4 mb-10">
                      <Film className="w-8 h-8 text-[#e50914]" />
                      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tighter uppercase">
                        {activeGenre} <span className="text-[#e50914]">Movies</span>
                      </h2>
                    </div>
                    
                    {filteredByGenre.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
                        {filteredByGenre.map((movie) => (
                          <div key={movie.id}>
                            <MovieCard movie={movie} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-40 border border-dashed border-white/5 rounded-3xl">
                         <ScrollText className="w-16 h-16 text-white/10 mb-4" />
                         <p className="text-sm font-bold uppercase tracking-widest text-[#9ca3af]">No movies found</p>
                      </div>
                    )}
                  </motion.div>
                ) : activeView === 'translated' ? (
                  <motion.div key="translated-dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 md:px-12 pt-[140px]">
                    <div className="mb-12">
                      <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tighter mb-4">Translated <span className="text-[#e50914]">Board</span></h1>
                      <div className="h-1 w-20 bg-[#e50914]" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {translatedMovies.map(movie => (
                        <div key={movie.id}>
                          <MovieCard movie={movie} />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : activeView === 'untranslated' ? (
                  <motion.div key="untranslated-dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 md:px-12 pt-[140px]">
                     <div className="mb-12">
                        <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tighter mb-4">Original <span className="text-white/40">Films</span></h1>
                        <div className="h-1 w-20 bg-white/20" />
                      </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {untranslatedMovies.map(movie => (
                        <div key={movie.id}>
                          <MovieCard movie={movie} />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="home-dashboard"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <MovieRow title="New Releases" movies={newReleases} />
                    
                    <MovieRow 
                      title="Translated Hits" 
                      movies={translatedMovies} 
                      className="bg-[#121417]/50 py-12 border-y border-white/5"
                    />

                    <MovieRow title="Popular Collection" movies={popularMovies} />

                    <div className="px-4 md:px-10 mb-20">
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          {[
                            { label: 'Top Rated', icon: Star, color: 'text-[#f59e0b]', count: '540+' },
                            { label: 'Trending', icon: TrendingUp, color: 'text-[#e50914]', count: '120+' },
                            { label: 'TV Shows', icon: Tv, color: 'text-blue-500', count: '89+' },
                            { label: 'Coming Soon', icon: Clock, color: 'text-purple-500', count: '15+' },
                          ].map((cat, i) => (
                            <div key={i} className="bg-[#121417] border border-white/5 p-8 rounded-xl flex flex-col items-center gap-4 group cursor-pointer hover:bg-[#1e2126] transition-all">
                              <div className={cn("p-4 bg-black/40 rounded-xl group-hover:scale-110 transition-transform shadow-xl", cat.color)}>
                                <cat.icon className="w-8 h-8" />
                              </div>
                              <div className="text-center">
                                <h3 className="text-lg font-bold tracking-tight uppercase">{cat.label}</h3>
                                <p className="text-xs font-semibold uppercase text-[#9ca3af] mt-1">{cat.count} Items</p>
                              </div>
                            </div>
                          ))}
                       </div>
                    </div>

                    <MovieRow title="International Selection" movies={untranslatedMovies} />
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </>
        )}
      </main>

      <footer className="bg-[#08090a] border-t border-white/5 pt-20 pb-10 px-4 md:px-12 relative z-10 font-sans">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold tracking-tighter uppercase text-[#e50914]">
                MOVIE<span className="text-white">TIME</span>
              </span>
            </div>
            <p className="text-[14px] font-medium text-[#9ca3af] leading-relaxed">
              Experience the best of Rwandan translations (Agasobanuye) and international blockbusters. Movie Time brings the theater experience right to your pocket.
            </p>
            <div className="flex items-center gap-4">
               <a href="#" className="p-3 bg-[#121417] rounded-full hover:bg-[#e50914] transition-all hover:scale-110"><Facebook className="w-4 h-4 text-[#9ca3af] hover:text-white" /></a>
               <a href="#" className="p-3 bg-[#121417] rounded-full hover:bg-[#1da1f2] transition-all hover:scale-110"><Twitter className="w-4 h-4 text-[#9ca3af] hover:text-white" /></a>
               <a href="#" className="p-3 bg-[#121417] rounded-full hover:bg-[#e1306c] transition-all hover:scale-110"><Instagram className="w-4 h-4 text-[#9ca3af] hover:text-white" /></a>
               <a href="#" className="p-3 bg-[#121417] rounded-full hover:bg-[#ff0000] transition-all hover:scale-110"><Youtube className="w-4 h-4 text-[#9ca3af] hover:text-white" /></a>
            </div>
          </div>
          
          <div>
            <h4 className="text-[14px] font-bold uppercase tracking-wider mb-8 border-b border-[#e50914] inline-block pb-1">Quick Links</h4>
            <ul className="flex flex-col gap-4 text-[13px] font-medium text-[#9ca3af]">
              <li className="hover:text-white transition-colors cursor-pointer" onClick={() => handleViewChange('home')}>Home Feed</li>
              <li className="hover:text-white transition-colors cursor-pointer" onClick={() => handleViewChange('translated')}>Translated movies</li>
              <li className="hover:text-white transition-colors cursor-pointer" onClick={() => handleViewChange('untranslated')}>Original Films</li>
              <li className="hover:text-white transition-colors cursor-pointer">Watch History</li>
            </ul>
          </div>

          <div>
             <h4 className="text-[14px] font-bold uppercase tracking-wider mb-8 border-b border-[#e50914] inline-block pb-1">Community</h4>
            <ul className="flex flex-col gap-4 text-[13px] font-medium text-[#9ca3af]">
              <li className="hover:text-white transition-colors cursor-pointer">Join Discord</li>
              <li className="hover:text-white transition-colors cursor-pointer">Official Blog</li>
              <li className="hover:text-white transition-colors cursor-pointer">Movie Request</li>
              <li className="hover:text-white transition-colors cursor-pointer">Help Center</li>
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <h4 className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b border-[#e50914] inline-block pb-1 self-start">Newsletter</h4>
            <p className="text-[13px] text-[#9ca3af]">Stay updated with the latest in cinematic excellence.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="EMAIL ADDRESS"
                className="bg-[#121417] border border-white/5 rounded-lg px-4 py-2 text-[13px] text-white placeholder:text-[#9ca3af]/50 focus:outline-none focus:border-[#e50914] w-full"
              />
              <button className="bg-[#e50914] px-4 py-2 rounded-lg hover:bg-[#b20710] transition-all active:scale-95">
                <Grid className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-8 border-t border-white/5">
           <p className="text-[11px] font-medium text-[#9ca3af] uppercase tracking-wider">© 2024 MOVIE TIME. PROUDLY CINEMATIC.</p>
           <div className="flex gap-8 text-[11px] font-medium text-[#9ca3af] uppercase tracking-wider">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
           </div>
        </div>
      </footer>
    </div>
  );
}

