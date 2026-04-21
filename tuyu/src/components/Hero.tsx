import { Play, Plus, Star, Volume2, Info, ChevronRight, Bookmark, Upload } from 'lucide-react';
import { Movie } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

interface HeroProps {
  movies: Movie[];
}

export function Hero({ movies }: HeroProps) {
  const [index, setIndex] = useState(0);
  const movie = movies[index];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % Math.min(movies.length, 3));
    }, 15000);
    return () => clearInterval(timer);
  }, [movies.length]);

  if (!movie) return null;

  return (
    <div className="relative h-[80vh] md:h-[75vh] w-full overflow-hidden bg-[#08090a] mt-[120px]">
      <AnimatePresence mode="wait">
        <motion.div 
          key={movie.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0"
        >
          <img 
            src={movie.bannerUrl} 
            alt={movie.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[15000ms] ease-linear scale-105 motion-safe:animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090a] via-[#08090a]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090a] via-[#08090a]/30 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex flex-col justify-center h-full px-4 md:px-20 max-w-6xl">
        <motion.div 
          key={movie.id + "-content"}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="flex flex-col items-start gap-3 md:gap-5"
        >
          <div className="flex items-center gap-4">
             {movie.isTranslated && (
                <div className="bg-[#f59e0b] text-black px-2 py-0.5 rounded-[4px] text-[11px] font-bold uppercase tracking-wider shadow-lg">
                  AGASOBANUYE
                </div>
              )}
              <div className="flex items-center gap-2 text-[#9ca3af] text-[13px] font-medium">
                <span>{movie.year}</span>
                <span>•</span>
                <div className="flex items-center gap-1 text-[#f59e0b]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-bold">{movie.ratingAverage}</span>
                </div>
                <span>•</span>
                <span>{movie.genres.join(' / ')}</span>
              </div>
          </div>
          
          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight leading-[1.05] text-white max-w-3xl">
            {movie.title}
          </h1>

          <p className="text-[14px] md:text-[15px] text-[#9ca3af] max-w-xl line-clamp-3 font-medium leading-relaxed">
            {movie.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-4">
             <button 
               onClick={() => {
                 if (movie.videoUrl) window.open(movie.videoUrl, '_blank');
                 else alert('No video URL available');
               }}
               className="flex items-center gap-2 bg-[#e50914] text-white px-7 py-3 rounded-[6px] font-bold text-[14px] transition-all hover:bg-[#b20710] shadow-lg shadow-red-900/20"
             >
                <Play className="w-4 h-4 fill-current" />
                Watch Online
             </button>
             
             {movie.downloadUrl && (
               <a 
                 href={movie.downloadUrl}
                 download
                 className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-7 py-3 rounded-[6px] font-bold text-[14px] transition-all border border-white/5"
               >
                  <Upload className="w-4 h-4 rotate-180" />
                  Download Offline
               </a>
             )}
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-10 right-4 md:right-20 z-10 flex flex-col items-end gap-6">
          <div className="flex flex-col gap-2">
            {movies.slice(0, 3).map((m, i) => (
              <button 
                key={m.id}
                onClick={() => setIndex(i)}
                className={cn(
                  "w-1 h-6 rounded-full transition-all duration-300",
                  index === i ? "bg-[#e50914] h-10 w-1.5" : "bg-white/20 hover:bg-white/40"
                )}
              />
            ))}
          </div>
      </div>
    </div>
  );
}
